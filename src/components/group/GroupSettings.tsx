import { useState } from 'react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface GroupSettingsProps {
  groupSize: 5 | 6 | 7;
  setGroupSize: (size: 5 | 6 | 7) => void;
  numberOfGroups: 2 | 3 | 4;
  setNumberOfGroups: (num: 2 | 3 | 4) => void;
  onGenerateGroups: () => void;
  onRandomRegroup: () => void;
  onSaveGroups: () => void;
  hasParticipants: boolean;
}

/**
 * 分组设置组件
 * 允许用户设置分组参数并执行分组操作
 */
export default function GroupSettings({
  groupSize,
  setGroupSize,
  numberOfGroups,
  setNumberOfGroups,
  onGenerateGroups,
  onRandomRegroup,
  onSaveGroups,
  hasParticipants
}: GroupSettingsProps) {
  const [saveTitle, setSaveTitle] = useState('');
  
  const handleSaveGroups = () => {
    onSaveGroups();
    setSaveTitle(''); // 清空输入框
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
          分组设置
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 每组人数设置 */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              每组人数
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[5, 6, 7].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setGroupSize(size as 5 | 6 | 7)}
                  className={cn(
                    "py-3 px-4 rounded-lg font-medium transition-all border-2",
                    groupSize === size
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                      : "border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300"
                  )}
                >
                  {size} 人/组
                </button>
              ))}
            </div>
          </div>
          
          {/* 组数设置 */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              总组数
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[2, 3, 4].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setNumberOfGroups(num as 2 | 3 | 4)}
                  className={cn(
                    "py-3 px-4 rounded-lg font-medium transition-all border-2",
                    numberOfGroups === num
                      ? "border-green-500 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                      : "border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300"
                  )}
                >
                  {num} 组
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* 操作按钮组 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={onGenerateGroups}
          disabled={!hasParticipants}
          className={cn(
            "py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center",
            "bg-green-600 hover:bg-green-700 text-white",
            "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-green-600"
          )}
        >
          <i className="fa fa-users mr-2"></i>
          生成分组
        </button>
        
        <button
          onClick={onRandomRegroup}
          disabled={!hasParticipants}
          className={cn(
            "py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center",
            "bg-purple-600 hover:bg-purple-700 text-white",
            "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-purple-600"
          )}
        >
          <i className="fa fa-random mr-2"></i>
          随机重分
        </button>
      </div>
    </div>
  );
}