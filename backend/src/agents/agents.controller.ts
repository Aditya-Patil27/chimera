import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AgentsService } from './agents.service';
import { ProcessThreadDto, QuestionDto } from './dto/agents.dto';

@ApiTags('agents')
@Controller('agents')
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Get('available')
  @ApiOperation({ summary: 'Get available AI agents' })
  @ApiResponse({ status: 200, description: 'List of available agents' })
  async getAvailableAgents() {
    return this.agentsService.getAvailableAgents();
  }

  @Get('health')
  @ApiOperation({ summary: 'Check AI service health' })
  @ApiResponse({ status: 200, description: 'AI service health status' })
  async checkHealth() {
    return this.agentsService.checkAIServiceHealth();
  }

  @Post('process-thread')
  @ApiOperation({ summary: 'Process email thread with AI agents' })
  @ApiResponse({ status: 200, description: 'Thread processing results' })
  async processThread(@Body() processThreadDto: ProcessThreadDto) {
    return this.agentsService.processEmailThread(
      processThreadDto.threadData,
      processThreadDto.agents
    );
  }

  @Post('summarize-thread')
  @ApiOperation({ summary: 'Summarize email thread' })
  @ApiResponse({ status: 200, description: 'Thread summary' })
  async summarizeThread(@Body() processThreadDto: ProcessThreadDto) {
    const summary = await this.agentsService.summarizeEmailThread(
      processThreadDto.threadData
    );
    return { summary };
  }

  @Post('extract-questions')
  @ApiOperation({ summary: 'Extract questions from email thread' })
  @ApiResponse({ status: 200, description: 'Extracted questions' })
  async extractQuestions(@Body() processThreadDto: ProcessThreadDto) {
    const questions = await this.agentsService.extractQuestionsFromThread(
      processThreadDto.threadData
    );
    return { questions };
  }

  @Post('answer-question')
  @ApiOperation({ summary: 'Answer question about email thread' })
  @ApiResponse({ status: 200, description: 'Question answer' })
  async answerQuestion(@Body() questionDto: QuestionDto) {
    const answer = await this.agentsService.answerQuestionAboutThread(
      questionDto.question,
      questionDto.threadData
    );
    return { question: questionDto.question, answer };
  }
}