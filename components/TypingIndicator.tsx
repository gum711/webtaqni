import React from 'react';

const TypingIndicator: React.FC = () => {
  return (
    <div className="flex space-x-1 space-x-reverse items-center p-2 bg-white/20 rounded-full w-fit">
      <div className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.3s]"></div>
      <div className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.15s]"></div>
      <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
    </div>
  );
};

export default TypingIndicator;