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
      icon: '⚛️'
    },
    {
      name: 'Backend',
      status: 'healthy',
      technology: 'Spring Boot',
      icon: '🍃'
    },
    {
      name: 'AI Service',
      status: aiServiceStatus as any,
      technology: 'FastAPI + T5',
      icon: '🤖'
    }
  ];

  const getStatusBadge = (status: string) => {
    const badges = {
      healthy: {
        bg: 'bg-green-100 dark:bg-green-900/30',
        text: 'text-green-600 dark:text-green-400',
        label: 'Active',
        dot: 'bg-green-500'
      },
      unhealthy: {
        bg: 'bg-yellow-100 dark:bg-yellow-900/30',
        text: 'text-yellow-600 dark:text-yellow-400',
        label: 'Warning',
        dot: 'bg-yellow-500'
      },
      disconnected: {
        bg: 'bg-red-100 dark:bg-red-900/30',
        text: 'text-red-600 dark:text-red-400',
        label: 'Offline',
        dot: 'bg-red-500'
      }
    };
    return badges[status as keyof typeof badges] || badges.disconnected;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Integration Status</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">System health overview</p>
        </div>
        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
          <span className="text-2xl">🔗</span>
        </div>
      </div>

      <div className="space-y-4">
        {services.map((service, index) => {
          const badge = getStatusBadge(service.status);
          return (
            <div
              key={index}
              className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{service.icon}</span>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">{service.name}</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{service.technology}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text} flex items-center`}>
                  <span className={`w-2 h-2 rounded-full ${badge.dot} mr-2 animate-pulse`}></span>
                  {badge.label}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full transition-all ${
                    service.status === 'healthy' ? 'bg-green-500 w-full' :
                    service.status === 'unhealthy' ? 'bg-yellow-500 w-2/3' :
                    'bg-red-500 w-1/3'
                  }`}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Stats */}
      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">99.9%</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Uptime</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">45ms</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Latency</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">3/3</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Services</div>
          </div>
        </div>
      </div>
    </div>
  );
};
