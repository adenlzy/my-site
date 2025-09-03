import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import ParticipantInput from '@/components/group/ParticipantInput';
import GroupSettings from '@/components/group/GroupSettings';
import GroupResult from '@/components/group/GroupResult';
import ManualGrouping from '@/components/group/ManualGrouping';
import HistoryRecords from '@/components/group/HistoryRecords';
import { useGrouping } from '@/hooks/useGrouping';

// 参与者类型定义
interface Participant {
  id: string;
  name: string;
  gender: 'male' | 'female';
}

// 组别类型定义
interface Group {
  id: string;
  name: string;
  members: Participant[];
}

// 分组历史类型定义
import { ManualGroup } from '@/types/group.types';

interface GroupHistory {
  id: string;
  timestamp: Date;
  groupSize: number;
  groups: Group[];
  participants: Participant[];
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<'current' | 'history'>('current');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [manualGroups, setManualGroups] = useState<ManualGroup[]>([]);
  const [numberOfGroups, setNumberOfGroups] = useState<2 | 3 | 4>(2);
  const [groupSize, setGroupSize] = useState<5 | 6 | 7>(5);
  
  const { 
  groups, 
  history, 
  createGroups, 
  saveCurrentGroups, 
  loadHistory,
  shuffleArray,
  deleteHistoryRecord
} = useGrouping();

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* 页面标题 */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">野薄荷分组</h1>
          <p className="text-gray-600 dark:text-gray-300">既然分不明白，那就随机吧</p>
        </div>
        
        {/* 标签切换 */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('current')}
              className={cn(
                "px-6 py-2 rounded-md text-sm font-medium transition-all",
                activeTab === 'current' 
                  ? "bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm" 
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              )}
            >
               新的分组
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={cn(
                "px-6 py-2 rounded-md text-sm font-medium transition-all",
                activeTab === 'history' 
                  ? "bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm" 
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              )}
            >
               我的分组
            </button>
          </div>
        </div>
        
        {/* 内容区域 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-8">
           {activeTab === 'current' ? (
             <div className="space-y-8">
               {/* 参与者输入区域 */}
                 <ParticipantInput onParseParticipants={(parsedParticipants) => {
                   setParticipants(parsedParticipants);
                   // 重置手动分组
                   setManualGroups([]);
                 }} />
               
               {/* 手动分组区域 */}
               {participants.length > 0 && (
                 <ManualGrouping 
                   participants={participants} 
                   manualGroups={manualGroups} 
                   setManualGroups={setManualGroups} 
                 />
               )}
               
               {/* 分组设置 */}
                <GroupSettings 
                  groupSize={groupSize} 
                  setGroupSize={setGroupSize}
                  numberOfGroups={numberOfGroups}
                  setNumberOfGroups={setNumberOfGroups}
                  onGenerateGroups={() => createGroups(participants, groupSize, numberOfGroups, false, manualGroups)}
                  onRandomRegroup={() => {
                    const shuffled = shuffleArray([...participants]);
                    createGroups(shuffled, groupSize, numberOfGroups, false, manualGroups);
                  }}
                  onSaveGroups={() => saveCurrentGroups(participants, groups, groupSize)}
                  hasParticipants={participants.length > 0}
                />
               
               {/* 分组结果 */}
                 <GroupResult 
                   groups={groups} 
                   onSaveGroups={() => saveCurrentGroups(participants, groups, groupSize)} 
                   hasParticipants={participants.length > 0}
                 />
             </div>
           ) : (
               <HistoryRecords history={history} onLoadHistory={loadHistory} onDeleteRecord={deleteHistoryRecord} />
           )}
        </div>
      </div>
    </div>
  );
}