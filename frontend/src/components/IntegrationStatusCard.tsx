import React from 'react';

interface ServiceStatus {
  name: string;
  status: 'healthy' | 'unhealthy' | 'disconnected';
  technology: string;
  icon: string;
}

interface IntegrationStatusCardProps {
  aiServiceStatus: string;
}

export const IntegrationStatusCard: React.FC<IntegrationStatusCardProps> = ({ aiServiceStatus }) => {
  const services: ServiceStatus[] = [
    {
      name: 'Frontend',
      status: 'healthy',
      technology: 'React + TypeScript',
      icon: 'FE'
    },
    {
      name: 'Backend',
      status: 'healthy',
      technology: 'Spring Boot',
      icon: 'BE'
    },
    {
      name: 'AI Service',
      status: aiServiceStatus as any,
      technology: 'FastAPI + T5',
      icon: 'AI'
    }
  ];

  const getStatusColor = (status: string) => {
    const colors = {
      healthy: 'bg-green-500',
      unhealthy: 'bg-yellow-500',
      disconnected: 'bg-red-500'
    };
    return colors[status as keyof typeof colors] || colors.disconnected;
  };

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-neutral-700">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Integration Status</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">System health</p>
        </div>
      </div>

      <div className="flex items-center justify-center space-x-6 py-4">
        {services.map((service, index) => (
          <div key={index} className="flex flex-col items-center group">
            <div className="relative">
              <div className={`w-12 h-12 rounded-full ${getStatusColor(service.status)} flex items-center justify-center shadow-lg transition-transform group-hover:scale-110`}>
                <span className="text-white text-xs font-bold">{service.icon}</span>
              </div>
              {service.status === 'healthy' && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse border-2 border-white dark:border-neutral-800"></span>
              )}
            </div>
            <span className="text-xs text-gray-600 dark:text-gray-400 mt-2 font-medium">{service.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
