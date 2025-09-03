import { useState } from 'react';
import { cn } from '@/lib/utils';
import { GroupHistory } from '@/types/group.types';
import { format } from 'date-fns';

 interface HistoryRecordsProps {
   history: GroupHistory[];
   onLoadHistory: (history: GroupHistory) => void;
   onDeleteRecord: (id: string) => void;
 }

/**
 * 历史记录组件
 * 展示和管理历史分组记录
 */
export default function HistoryRecords({ history, onLoadHistory, onDeleteRecord }: HistoryRecordsProps) {
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);
  
  const toggleRecordExpand = (record: GroupHistory) => {
    // 加载分组数据
    onLoadHistory(record);
    
    // 切换展开状态
    setExpandedRecordId(prevId => 
      prevId === record.id ? null : record.id
    );
  };
  
  if (history.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
          <i className="fa fa-history text-2xl text-gray-400"></i>
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">暂无历史记录</h3>
        <p className="text-gray-500 dark:text-gray-400">创建并保存分组后，历史记录将显示在这里</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
       <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
         我的分组记录
       </h3>
      
      <div className="space-y-4">
        {history.map((record, index) => (
          <div 
            key={record.id}
            className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden transition-all hover:shadow-md"
          >
            {/* 可点击的记录头部，用于展开/折叠 */}
            <div 
              className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              onClick={() => toggleRecordExpand(record)}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                 <div className="flex items-center">
                   <i className={`fa ${expandedRecordId === record.id ? 'fa-chevron-down' : 'fa-chevron-right'} mr-2 text-gray-500 transition-transform`}></i>
                   <h4 className="font-semibold text-gray-800 dark:text-gray-200">分组记录 {history.length - index}</h4>
                 </div>
                <div className="flex items-center gap-4">
                   <span className="text-sm text-gray-500 dark:text-gray-400">
                     {format(new Date(record.timestamp), 'yyyy-MM-dd')}
                   </span>
                   <button 
                     onClick={(e) => {
                       e.stopPropagation();
                       if (window.confirm('确定要删除这条分组记录吗？')) {
                         onDeleteRecord(record.id);
                       }
                     }}
                     className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 ml-4"
                   >
                     <i className="fa fa-trash"></i>
                   </button>
                </div>
              </div>
            </div>
            
            {/* 展开时显示的分组详情 */}
            {expandedRecordId === record.id && (
              <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/30">
                <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
                  {record.groups.map((group) => (
                    <div 
                      key={group.id}
                      className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-3"
                    >
                      <div className="font-medium text-gray-800 dark:text-gray-200 mb-2">{group.name}</div>
                      <ul className="space-y-1 text-sm">
                        {group.members.map((member) => (
                          <li key={member.id} className="flex items-center py-1">
                            <span className={`w-2 h-2 rounded-full mr-2 ${
                              member.gender === 'male' ? 'bg-blue-500' : 'bg-pink-500'
                            }`}></span>
                            <span className={member.name === '替补' ? 'text-gray-400 italic' : 'text-gray-700 dark:text-gray-300'}>
                              {member.name}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}