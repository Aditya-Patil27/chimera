import torch
from datasets import load_dataset
from transformers import (
    AutoModelForSeq2SeqLM,
    AutoTokenizer,
    Seq2SeqTrainingArguments,
    Seq2SeqTrainer,
    DataCollatorForSeq2Seq
)
import numpy as np
import evaluate

# --- 1. Configuration and Setup ---
MODEL_NAME = "google-t5/t5-base"
DATASET_ID = "abisee/cnn_dailymail"
DATASET_CONFIG = "3.0.0"
OUTPUT_DIR = "./t5_full_finetune_summarization"
MAX_INPUT_LENGTH = 1024  # Max tokens for the article
MAX_TARGET_LENGTH = 128  # Max tokens for the summary

# --- 2. Load Model, Tokenizer, and Dataset ---
print(f"Loading model: {MODEL_NAME}...")
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForSeq2SeqLM.from_pretrained(MODEL_NAME)

print(f"Loading dataset: {DATASET_ID}...")
# Loading the whole DatasetDict which includes train, validation, and test splits
ds = load_dataset(DATASET_ID, DATASET_CONFIG)

# --- 3. Preprocessing Function ---

def preprocess_function(examples):
    # T5 requires the task prefix 'summarize: '
    inputs = [f"summarize: {article}" for article in examples["article"]]
    
    # Tokenize the input articles
    model_inputs = tokenizer(
        inputs, 
        max_length=MAX_INPUT_LENGTH, 
        truncation=True, 
        padding="max_length"
    )
    
    # Tokenize the target summaries (labels)
    with tokenizer.as_target_tokenizer():
        labels = tokenizer(
            examples["highlights"], 
            max_length=MAX_TARGET_LENGTH, 
            truncation=True, 
            padding="max_length"
        ).input_ids

    # Replace padding token IDs with -100 so they are ignored in the loss calculation
    labels = [[(label if label != tokenizer.pad_token_id else -100) for label in row] for row in labels]
    model_inputs["labels"] = labels
    
    return model_inputs

# Apply preprocessing to the dataset
print("Tokenizing dataset...")
tokenized_datasets = ds.map(
    preprocess_function, 
    batched=True, 
    remove_columns=["article", "highlights", "id"]
)

# --- 4. Define Evaluation Metrics ---

# Load the ROUGE metric, standard for summarization
metric = evaluate.load("rouge")

def compute_metrics(eval_pred):
    predictions, labels = eval_pred
    
    # Decode predictions and labels
    decoded_preds = tokenizer.batch_decode(predictions, skip_special_tokens=True)
    
    # Replace -100 in labels as they were used for loss masking
    labels = np.where(labels != -100, labels, tokenizer.pad_token_id)
    decoded_labels = tokenizer.batch_decode(labels, skip_special_tokens=True)
    
    # Compute ROUGE scores
    result = metric.compute(
        predictions=decoded_preds, 
        references=decoded_labels, 
        use_stemmer=True
    )
    
    # Clean up results for logging
    result = {k: round(v * 100, 4) for k, v in result.items()}
    
    # Generate length metric for context
    prediction_lens = [np.count_nonzero(pred != tokenizer.pad_token_id) for pred in predictions]
    result["gen_len"] = np.mean(prediction_lens)
    
    return result

# --- 5. Training Arguments and Trainer Setup ---

training_args = Seq2SeqTrainingArguments(
    output_dir=OUTPUT_DIR,
    num_train_epochs=3,                     # Number of training epochs
    per_device_train_batch_size=8,          # Adjust based on your VRAM
    per_device_eval_batch_size=8,           # Adjust based on your VRAM
    warmup_steps=500,                       # Learning rate warmup
    weight_decay=0.01,
    logging_dir='./logs',
    logging_steps=100,
    save_strategy="epoch",
    evaluation_strategy="epoch",
    load_best_model_at_end=True,            # Load best model based on metric
    fp16=torch.cuda.is_available(),         # Use float16 precision if GPU is available
    predict_with_generate=True,             # Enable generation during evaluation
    report_to="none",                       # Disable logging to external services
)

# Data collator prepares the batches (handles padding, etc.)
data_collator = DataCollatorForSeq2Seq(tokenizer, model=model)

trainer = Seq2SeqTrainer(
    model=model,
    args=training_args,
    train_dataset=tokenized_datasets["train"],
    eval_dataset=tokenized_datasets["validation"],
    tokenizer=tokenizer,
    data_collator=data_collator,
    compute_metrics=compute_metrics,
)

# --- 6. Start Training ---
print("Starting full fine-tuning...")
trainer.train()

# --- 7. Save Final Model ---
trainer.save_model(OUTPUT_DIR)
print(f"Full fine-tuned model saved to {OUTPUT_DIR}")