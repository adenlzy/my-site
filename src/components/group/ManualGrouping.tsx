import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Participant, ManualGroup } from '@/types/group.types';
import { toast } from 'sonner';

interface ManualGroupingProps {
  participants: Participant[];
  manualGroups: ManualGroup[];
  setManualGroups: (groups: ManualGroup[]) => void;
}

/**
 * 手动分组组件
 * 允许用户在自动分组前选择特定参与者组成手动分组
 */
export default function ManualGrouping({ participants, manualGroups, setManualGroups }: ManualGroupingProps) {
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const [availableParticipants, setAvailableParticipants] = useState<Participant[]>([]);

  // 过滤掉已在手动分组中的参与者
  useEffect(() => {
    const manuallyGroupedIds = manualGroups.flatMap(group => 
      group.members.map(member => member.id)
    );
    
    setAvailableParticipants(
      participants.filter(participant => !manuallyGroupedIds.includes(participant.id))
    );
    
    // 清除已不在可用参与者列表中的选中项
    setSelectedParticipants(prev => 
      prev.filter(id => availableParticipants.some(p => p.id === id))
    );
  }, [participants, manualGroups]);

  const toggleParticipant = (id: string) => {
    setSelectedParticipants(prev => 
      prev.includes(id)
        ? prev.filter(participantId => participantId !== id)
        : [...prev, id]
    );
  };

  const createManualGroup = () => {
    if (selectedParticipants.length === 0) {
      toast.error('请至少选择一名参与者');
      return;
    }
    
    if (!groupName.trim()) {
      toast.error('请输入分组名称');
      return;
    }
    
    const newGroup: ManualGroup = {
      id: `manual-group-${Date.now()}`,
      name: groupName.trim(),
      members: selectedParticipants.map(id => 
        participants.find(p => p.id === id) as Participant
      )
    };
    
    setManualGroups(prev => [...prev, newGroup]);
    setSelectedParticipants([]);
    setGroupName('');
    toast.success(`已创建手动分组: ${newGroup.name}`);
  };

  const removeManualGroup = (groupId: string) => {
    setManualGroups(prev => prev.filter(group => group.id !== groupId));
    toast.info('已移除手动分组');
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
          创建小团体
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          选择需要预先分配到同一组的参与者，这些分组将优先创建
        </p>
      </div>
      
      {/* 手动创建分组区域 */}
      <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="输入分组名称（例如：主力队）"
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={createManualGroup}
            disabled={selectedParticipants.length === 0 || !groupName.trim()}
            className={cn(
              "px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap",
              selectedParticipants.length > 0 && groupName.trim()
                ? "bg-green-600 hover:bg-green-700 text-white"
                : "bg-gray-400 cursor-not-allowed text-gray-600 dark:bg-gray-600 dark:text-gray-400"
            )}
          >
            创建手动分组
          </button>
        </div>
        
        {/* 参与者选择列表 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-60 overflow-y-auto p-2 border border-gray-200 dark:border-gray-700 rounded-lg">
          {availableParticipants.length > 0 ? (
            availableParticipants.map(participant => (
              <label
                key={participant.id}
                className={cn(
                  "flex items-center p-2 rounded-lg cursor-pointer transition-colors",
                  selectedParticipants.includes(participant.id)
                    ? "bg-blue-100 dark:bg-blue-900/40 border border-blue-300 dark:border-blue-700"
                    : "hover:bg-gray-100 dark:hover:bg-gray-800 border border-transparent"
                )}
              >
                <input
                  type="checkbox"
                  checked={selectedParticipants.includes(participant.id)}
                  onChange={() => toggleParticipant(participant.id)}
                  className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <div className="flex items-center">
                  <span className={`w-2 h-2 rounded-full mr-1.5 ${
                    participant.gender === 'male' ? 'bg-blue-500' : 'bg-pink-500'
                  }`}></span>
                  <span className="text-sm text-gray-800 dark:text-gray-200 truncate">{participant.name}</span>
                </div>
              </label>
            ))
          ) : (
            <div className="col-span-full text-center py-4 text-gray-500 dark:text-gray-400 text-sm">
              {participants.length > 0 ? '所有参与者已加入手动分组' : '请先解析参与者信息'}
            </div>
          )}
        </div>
      </div>
      
      {/* 已创建的手动分组 */}
      {manualGroups.length > 0 && (
        <div className="space-y-3">
           <h4 className="font-medium text-gray-800 dark:text-gray-200">已创建的小团体 ({manualGroups.length})</h4>
           <div className="space-y-3 max-h-60 overflow-y-auto">
            {manualGroups.map(group => (
              <div key={group.id} className="bg-white dark:bg-gray-900 p-3 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
                <div className="flex justify-between items-center mb-2">
                  <h5 className="font-medium text-gray-800 dark:text-gray-200">{group.name}</h5>
                  <button
                    onClick={() => removeManualGroup(group.id)}
                    className="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300"
                  >
                    <i className="fa fa-times"></i>
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.members.map(member => (
                    <span key={member.id} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full flex items-center">
                      <span className={`w-1.5 h-1.5 rounded-full mr-1 ${
                        member.gender === 'male' ? 'bg-blue-500' : 'bg-pink-500'
                      }`}></span>
                      {member.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}