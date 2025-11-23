// components/Loading.tsx
'use client';

import { Sparkles, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

type LoadingStyle = 'spinner' | 'pulse' | 'dots' | 'bar';

interface LoadingProps {
  message?: string;
  style?: LoadingStyle;
  className?: string;
  fullScreen?: boolean;
}

const Loading = ({
  message = 'Loading Opportunities...',
  style = 'spinner',
  className = '',
  fullScreen = true,
}: LoadingProps) => {
  const containerClasses = `${fullScreen ? 'fixed inset-0 ' : ''}flex items-center justify-center z-50 bg-white/80 ${className}`;

  const renderLoader = () => {
    switch (style) {
      case 'spinner':
        return (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            className="text-indigo-600"
          >
            <Loader2 className="w-8 h-8" />
          </motion.div>
        );
      case 'pulse':
        return (
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="p-4 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600"
          >
            <Sparkles className="w-6 h-6 text-white" />
          </motion.div>
        );
      case 'dots':
        return (
          <div className="flex space-x-2">
            {[0, 0.2, 0.4].map((delay) => (
              <motion.div
                key={delay}
                animate={{ y: [0, -10, 0], opacity: [0.6, 1, 0.6] }}
                transition={{
                  repeat: Infinity,
                  duration: 1.5,
                  delay,
                }}
                className="w-3 h-3 rounded-full bg-indigo-600"
              />
            ))}
          </div>
        );
      case 'bar':
        return (
          <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              initial={{ x: -32, width: 32 }}
              animate={{ x: 32 }}
              transition={{
                repeat: Infinity,
                duration: 1.5,
                ease: 'easeInOut',
              }}
              className="h-full bg-gradient-to-r from-blue-400 to-indigo-600"
            />
          </div>
        );
      default:
        return <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />;
    }
  };

  return (
    <div className={containerClasses}>
      <div className="flex flex-col items-center space-y-4">
        {renderLoader()}
        {message && (
          <motion.p
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            transition={{
              repeat: Infinity,
              repeatType: 'reverse',
              duration: 1.5,
            }}
            className="text-gray-600 font-medium mt-4"
          >
            {message}
          </motion.p>
        )}
      </div>
    </div>
  );
};

export default Loading;
