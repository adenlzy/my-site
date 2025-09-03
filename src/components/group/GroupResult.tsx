import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Group, Participant } from '@/types/group.types';
import { toast } from 'sonner';

interface GroupResultProps {
   groups: Group[];
   onSaveGroups: () => void;
   hasParticipants: boolean;
 }

/**
 * 分组结果展示组件
 */
export default function GroupResult({ groups, onSaveGroups, hasParticipants }: GroupResultProps) {
  // 只有当有参与者但没有分组结果时才显示提示
  if (groups.length === 0 && hasParticipants) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
          <i className="fa fa-users text-2xl text-gray-400"></i>
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">暂无分组结果</h3>
        <p className="text-gray-500 dark:text-gray-400">请先输入参与者信息并生成分组</p>
      </div>
    );
  } else if (groups.length === 0) {
    // 没有参与者信息时不显示任何内容
    return null;
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
          分组结果
        </h3>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          共 {groups.length} 个组
        </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map((group) => (
          <div 
            key={group.id}
            className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden transition-all hover:shadow-md"
          >
             <div className="bg-blue-50 dark:bg-blue-900/20 px-6 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div 
                className="font-semibold text-blue-600 dark:text-blue-400 cursor-pointer focus:outline-none"
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => {
                  const newName = e.currentTarget.textContent?.trim() || group.name;
                  if (newName !== group.name) {
                    // In a real application, you would update the state here
                    console.log(`Group name changed from "${group.name}" to "${newName}"`);
                  }
                }}
              >
                {group.name}
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {group.members.length} 人
              </span>
            </div>
            
            <div className="p-4">
              <ul className="space-y-2">
                 {group.members.map((member) => (
                    <li key={member.id} className="flex items-center py-1.5 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      {member.name === '替补' ? (
                        <span className="w-2 h-2 rounded-full mr-2 bg-gray-300 dark:bg-gray-600"></span>
                      ) : (
                        <span className={`w-2 h-2 rounded-full mr-2 ${
                          member.gender === 'male' ? 'bg-blue-500' : 'bg-pink-500'
                        }`}></span>
                      )}
                      <span className={`text-gray-800 dark:text-gray-200 ${
                        member.name === '替补' ? 'text-gray-400 dark:text-gray-500 italic' : ''
                      }`}>{member.name}</span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
       
       {/* 保存分组按钮 */}
       {groups.length > 0 && (
         <div className="mt-6 text-center">
           <button
             onClick={onSaveGroups}
             className="py-3 px-6 rounded-lg font-medium transition-all inline-flex items-center bg-blue-600 hover:bg-blue-700 text-white"
           >
             <i className="fa fa-save mr-2"></i>
             保留分组
           </button>
         </div>
       )}
     </div>
   );
}