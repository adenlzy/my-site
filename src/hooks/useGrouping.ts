import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Participant, Group, GroupHistory, ManualGroup } from '@/types/group.types';

export function useGrouping() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [history, setHistory] = useState<GroupHistory[]>([]);
  
  // 从localStorage加载历史记录
  useEffect(() => {
    const loadHistory = () => {
      try {
        const savedHistory = localStorage.getItem('groupingHistory');
        if (savedHistory) {
          const parsedHistory = JSON.parse(savedHistory) as GroupHistory[];
          // 将字符串日期转换回Date对象
          const historyWithDates = parsedHistory.map(record => ({
            ...record,
            timestamp: new Date(record.timestamp)
          }));
          setHistory(historyWithDates);
        }
      } catch (error) {
        console.error('Failed to load grouping history:', error);
        toast.error('加载历史记录失败');
      }
    };

    loadHistory();
  }, []);

  const createGroups = (participants: Participant[], groupSize: number, numberOfGroups: number, shuffle: boolean = false, manualGroups: ManualGroup[] = []): Group[] => {
      if (participants.length === 0) {
        toast.error('没有参与者数据，请先输入参与者信息');
        return [];
      }
       
   if (groupSize < 1) {
     toast.error('请设置有效的每组人数');
     return [];
   }
   
   if (numberOfGroups < 1) {
     toast.error('请设置有效的组数');
     return [];
   }
      
      // 1. 处理手动分组，将其转换为"种子组"（需要补充成员）
      // 检查手动分组是否有超过目标人数的情况
      const oversizedManualGroups = manualGroups.filter(g => g.members.length > groupSize);
      if (oversizedManualGroups.length > 0) {
        toast.error(`手动分组"${oversizedManualGroups[0].name}"人数(${oversizedManualGroups[0].members.length})超过目标分组人数(${groupSize})`);
        return [];
      }
      
      // 2. 收集所有已在手动分组中的参与者ID
      const manuallyGroupedIds = manualGroups.flatMap(group => 
        group.members.map(member => member.id)
      );
      
      // 3. 获取剩余可分配的参与者
      let remainingParticipants = participants.filter(participant => 
        !manuallyGroupedIds.includes(participant.id)
      );
      
      // 4. 如果需要随机打乱，先打乱剩余参与者顺序
      if (shuffle) {
        remainingParticipants = shuffleArray(remainingParticipants);
      }
      
      // 5. 计算目标总人数和需要的替补人数
      const targetTotalMembers = groupSize * numberOfGroups;
      const manualGroupsTotal = manualGroups.reduce((sum, group) => sum + group.members.length, 0);
      const remainingTotal = remainingParticipants.length;
      const existingTotal = manualGroupsTotal + remainingTotal;
      const substituteCount = Math.max(0, targetTotalMembers - existingTotal);
      
      // 6. 创建最终的目标组数（严格按照用户选择的数量）
      const finalGroups: Group[] = Array.from({ length: numberOfGroups }, (_, i) => ({
        id: `group-${Date.now()}-${i}`,
         name: ['黄队', '蓝队', '粉队', '红队'][i] || `分组 ${i + i}`,
        members: []
      }));
      
      // 7. 计算每个手动分组需要补充的人数，并分配到各组中
      const shuffledManualGroups = shuffleArray([...manualGroups]);
      const groupCapacities = new Array(numberOfGroups).fill(groupSize); // 跟踪每个组的剩余容量
      
      // 先尝试分配所有手动分组
      const unassignedManualGroups: ManualGroup[] = [];
      shuffledManualGroups.forEach(manualGroup => {
        // 检查手动分组本身是否超过人数限制
        if (manualGroup.members.length > groupSize) {
          toast.error(`手动分组"${manualGroup.name}"人数(${manualGroup.members.length})超过目标分组人数(${groupSize})`);
          return;
        }
        
        // 找到第一个有足够容量的组
        let assigned = false;
        for (let i = 0; i < finalGroups.length; i++) {
          const currentGroupSize = finalGroups[i].members.length;
          const requiredCapacity = manualGroup.members.length;
          
          if (currentGroupSize + requiredCapacity <= groupSize) {
            finalGroups[i].members.push(...manualGroup.members);
            groupCapacities[i] -= requiredCapacity;
            assigned = true;
            break;
          }
        }
        
        if (!assigned) {
          unassignedManualGroups.push(manualGroup);
        }
      });
      
      // 如果有未分配的手动分组，需要拆分它们
      if (unassignedManualGroups.length > 0) {
        toast.warning(`部分手动分组无法完整分配，将拆分处理: ${unassignedManualGroups.map(g => g.name).join(', ')}`);
        
        // 合并所有未分配手动分组的成员并重新分配
        const unassignedMembers = unassignedManualGroups.flatMap(g => g.members);
        const shuffledUnassigned = shuffleArray(unassignedMembers);
        
        shuffledUnassigned.forEach(member => {
          // 找到第一个有容量的组
          for (let i = 0; i < finalGroups.length; i++) {
            if (finalGroups[i].members.length < groupSize) {
              finalGroups[i].members.push(member);
              groupCapacities[i]--;
              break;
            }
          }
        });
      }
      
      // 8. 性别平衡处理 - 确保女生均匀分配
      // 8.1 从所有参与者中提取女生（包括已在手动分组中的）
      const allFemaleParticipants = participants.filter(p => p.gender === 'female');
      const totalFemales = allFemaleParticipants.length;
      
      // 8.2 从手动分组中提取已分配的女生
      const manuallyAssignedFemales = manualGroups
        .flatMap(g => g.members)
        .filter(m => m.gender === 'female');
      const remainingFemales = remainingParticipants.filter(p => p.gender === 'female');
      
      // 8.3 如果有女生参与者，确保均匀分配
      if (totalFemales > 0) {
        // 计算每组应分配的女生数量
        const baseFemalesPerGroup = Math.floor(totalFemales / numberOfGroups);
        const extraFemales = totalFemales % numberOfGroups;
        
        // 检查是否能保证每组至少有一名女生
        if (baseFemalesPerGroup === 0 && totalFemales < numberOfGroups) {
          toast.warning(`女生人数(${totalFemales})少于组数(${numberOfGroups})，无法保证每组都有女生`);
        }
        
        // 8.4 为每个组计算目标女生数量
        const femaleTargets = finalGroups.map((_, index) => 
          baseFemalesPerGroup + (index < extraFemales ? 1 : 0)
        );
        
        // 8.5 检查手动分组中已有的女生是否符合目标分配
        const currentFemalesPerGroup = finalGroups.map(group => 
          group.members.filter(m => m.gender === 'female').length
        );
        
        // 8.6 计算每个组还需要的女生数量
        const neededFemalesPerGroup = femaleTargets.map((target, index) => 
          Math.max(0, target - currentFemalesPerGroup[index])
        );
        
        // 8.7 分配剩余女生到需要的组
        let availableFemales = [...remainingFemales];
        if (shuffle) {
          availableFemales = shuffleArray(availableFemales);
        }
        
        // 先分配需要女生的组
        neededFemalesPerGroup.forEach((needed, groupIndex) => {
          for (let i = 0; i < needed && availableFemales.length > 0; i++) {
            const femaleIndex = availableFemales.findIndex(p => p.gender === 'female');
            if (femaleIndex !== -1) {
              const female = availableFemales.splice(femaleIndex, 1)[0];
              finalGroups[groupIndex].members.push(female);
              groupCapacities[groupIndex]--;
              // 从remainingParticipants中移除已分配的女生
              remainingParticipants = remainingParticipants.filter(p => p.id !== female.id);
            }
          }
        });
      }
      
      // 9. 分配剩余参与者到各组，根据剩余容量均匀分配
      let remainingParticipantsCopy = [...remainingParticipants];
      if (shuffle) {
        remainingParticipantsCopy = shuffleArray(remainingParticipantsCopy);
      }
      
      remainingParticipantsCopy.forEach(participant => {
        // 找到剩余容量最大的组
        let maxCapacityIndex = 0;
        let maxCapacity = groupCapacities[0];
        
        for (let i = 1; i < groupCapacities.length; i++) {
          if (groupCapacities[i] > maxCapacity) {
            maxCapacity = groupCapacities[i];
            maxCapacityIndex = i;
          }
        }
        
        // 如果还有容量，添加到该组
        if (maxCapacity > 0) {
          finalGroups[maxCapacityIndex].members.push(participant);
          groupCapacities[maxCapacityIndex]--;
        }
      });
      
      // 10. 添加替补成员，确保每组恰好达到groupSize人数
      finalGroups.forEach((group, index) => {
        const neededSubstitutes = groupSize - group.members.length;
        for (let i = 0; i < neededSubstitutes; i++) {
          group.members.push({
            id: `substitute-${Date.now()}-${index}-${i}`,
            name: '替补',
            gender: 'male' // 默认性别，不影响显示
          });
        }
      });
      
      // 11. 最终检查所有分组大小是否符合要求
      const validGroups = finalGroups.filter(g => g.members.length > 0);
      
      setGroups(validGroups);
      toast.success(`成功创建 ${validGroups.length} 个分组，每组 ${groupSize} 人`);
      return validGroups;
   };

  /**
   * 保存当前分组到历史记录
   */
   const saveCurrentGroups = (participants: Participant[], groups: Group[], groupSize: number) => {
    if (groups.length === 0) {
      toast.error('没有可保存的分组，请先创建分组');
      return;
    }
    
    const newHistoryRecord: GroupHistory = {
      id: `history-${Date.now()}`,
      timestamp: new Date(),
      groupSize,
      groups: [...groups],
      participants: [...participants],
       title: `分组记录 ${new Date().toLocaleString()}`
    };
    
    // 添加到历史记录并保存到localStorage
    const updatedHistory = [newHistoryRecord, ...history];
    setHistory(updatedHistory);
    
    try {
      localStorage.setItem('groupingHistory', JSON.stringify(updatedHistory));
      toast.success('分组记录已保存');
    } catch (error) {
      console.error('Failed to save grouping history:', error);
      toast.error('保存分组记录失败');
    }
  };

  /**
   * 加载历史记录
   */
  const loadHistory = (historyRecord: GroupHistory) => {
    setGroups([...historyRecord.groups]);
    toast.success(`已加载 ${historyRecord.title || '历史分组'}`);
  };

  /**
   * 打乱数组顺序 (Fisher-Yates算法)
   */
  function shuffleArray<T>(array: T[]): T[] {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  }

   const deleteHistoryRecord = (recordId: string) => {
     try {
       const updatedHistory = history.filter(record => record.id !== recordId);
       setHistory(updatedHistory);
       localStorage.setItem('groupingHistory', JSON.stringify(updatedHistory));
       toast.success('分组记录已删除');
     } catch (error) {
       console.error('Failed to delete grouping history:', error);
       toast.error('删除分组记录失败');
     }
   };
 
   return {
     groups,
     history,
     createGroups,
     saveCurrentGroups,
     deleteHistoryRecord,
    loadHistory,
    shuffleArray
  };
}