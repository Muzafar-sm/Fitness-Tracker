import React from 'react';

interface MacroChartProps {
  protein: number;
  carbs: number;
  fat: number;
  size?: number;
}

export const MacroChart: React.FC<MacroChartProps> = ({
  protein,
  carbs,
  fat,
  size = 200
}) => {
  const total = protein + carbs + fat;
  
  if (total === 0) {
    return (
      <div className={`w-${size} h-${size} flex items-center justify-center text-gray-500`}>
        No data
      </div>
    );
  }

  const proteinPercentage = (protein / total) * 100;
  const carbsPercentage = (carbs / total) * 100;
  const fatPercentage = (fat / total) * 100;

  const proteinAngle = (proteinPercentage / 100) * 360;
  const carbsAngle = (carbsPercentage / 100) * 360;
  const fatAngle = (fatPercentage / 100) * 360;

  const radius = size / 2 - 20;
  const centerX = size / 2;
  const centerY = size / 2;

  const createArc = (startAngle: number, endAngle: number, color: string) => {
    const start = (startAngle - 90) * (Math.PI / 180);
    const end = (endAngle - 90) * (Math.PI / 180);
    
    const x1 = centerX + radius * Math.cos(start);
    const y1 = centerY + radius * Math.sin(start);
    const x2 = centerX + radius * Math.cos(end);
    const y2 = centerY + radius * Math.sin(end);
    
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    
    return (
      <path
        d={`M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`}
        fill={color}
        className="transition-all duration-300 hover:opacity-80"
      />
    );
  };

  let currentAngle = 0;
  const proteinArc = createArc(currentAngle, currentAngle + proteinAngle, '#3B82F6');
  currentAngle += proteinAngle;
  const carbsArc = createArc(currentAngle, currentAngle + carbsAngle, '#10B981');
  currentAngle += carbsAngle;
  const fatArc = createArc(currentAngle, currentAngle + fatAngle, '#F59E0B');

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} className="mb-4">
        {proteinArc}
        {carbsArc}
        {fatArc}
        <circle
          cx={centerX}
          cy={centerY}
          r={radius * 0.6}
          fill="white"
          className="drop-shadow-sm"
        />
        <text
          x={centerX}
          y={centerY - 10}
          textAnchor="middle"
          className="text-lg font-semibold fill-gray-900"
        >
          {total.toFixed(0)}g
        </text>
        <text
          x={centerX}
          y={centerY + 8}
          textAnchor="middle"
          className="text-sm fill-gray-600"
        >
          Total
        </text>
      </svg>
      
      <div className="flex flex-wrap justify-center gap-4 text-sm">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-blue-500 rounded-sm mr-2"></div>
          <span>Protein ({proteinPercentage.toFixed(1)}%)</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-emerald-500 rounded-sm mr-2"></div>
          <span>Carbs ({carbsPercentage.toFixed(1)}%)</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-amber-500 rounded-sm mr-2"></div>
          <span>Fat ({fatPercentage.toFixed(1)}%)</span>
        </div>
      </div>
    </div>
  );
};