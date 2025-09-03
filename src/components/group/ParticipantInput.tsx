import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Participant } from '@/types/group.types';
import { toast } from 'sonner';

interface ParticipantInputProps {
  onParseParticipants: (participants: Participant[]) => void;
}

/**
 * 参与者输入组件
 * 允许用户粘贴参与者信息并解析为结构化数据
 */
export default function ParticipantInput({ onParseParticipants }: ParticipantInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  
  const handleParse = () => {
    if (!inputValue.trim()) {
      toast.error('请输入参与者信息');
      return;
    }
    
    setIsParsing(true);
    
    try {
      // 解析输入的参与者数据
      const lines = inputValue.trim().split('\n');
      const participants: Participant[] = [];
      
      lines.forEach((line, index) => {
        const trimmedLine = line.trim();
        if (!trimmedLine) return;
        
             // 匹配格式：序号.【级别】姓名 性别标识，仅提取姓名和性别标识
   // 增强正则表达式以更好地处理包含英文、空格和特殊字符的姓名
   // 使用Unicode属性转义确保支持中英文混合姓名
    // 增强的正则表达式，支持更多特殊字符和表情符号，确保性别标识在末尾
     // 增强的正则表达式，支持更多特殊字符和表情符号，确保性别标识在末尾
     const regex = /^(\d+)\.\s*【[^】]*】\s*([\p{L}\p{N}\s·\-_¥🥏🍊\p{Emoji}\p{P}]+?)\s*([🌿🎀])\s*$/u;
   const match = trimmedLine.match(regex);
   
   if (match) {
     const id = match[1];
     const name = match[2].trim();
     const genderSymbol = match[3]; // 捕获性别标识
     
     // 确定性别
     let gender = genderSymbol === '🎀' ? 'female' : 'male';
     
     participants.push({
       id,
       name,
       gender
     });
    } else {
      // 尝试更宽松的解析，仅提取末尾的性别标识
      const fallbackRegex = /^(\d+)\.\s*【[^】]*】\s*(.+?)\s*([🌿🎀])\s*$/u;
      const fallbackMatch = trimmedLine.match(fallbackRegex);
      
      if (fallbackMatch) {
        const id = fallbackMatch[1];
        const name = fallbackMatch[2].trim();
        const genderSymbol = fallbackMatch[3];
        let gender = genderSymbol === '🎀' ? 'female' : 'male';
        
        participants.push({ id, name, gender });
        toast.info(`第${index + 1}行使用了宽松解析: "${name}"`);
      } else {
        console.error(`解析错误: 第${index + 1}行格式不正确 - "${trimmedLine}"`);
        toast.warning(`解析错误: 第${index + 1}行格式不正确，请检查格式是否为"序号.【级别】姓名 性别标识"`);
      }
    }
      });
      
      onParseParticipants(participants);
      
      // 解析成功后清空输入框
      if (participants.length > 0) {
        setInputValue('');
      }
    } catch (error) {
      console.error('Failed to parse participants:', error);
      toast.error('解析参与者信息失败，请检查输入格式');
    } finally {
      setIsParsing(false);
    }
  };
  
  return (
    <div className="space-y-4">
      <div>
         <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
          都谁报名了
        </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
  请粘贴参与者信息，每行一个，格式为:
<br />
"序号.【级别】姓名 性别标识"（男生用🌿、女生用🎀）
<br />
  例如: "1.【1.0】张三 🌿" 或 "2.【2.5】李四 🎀"
<br />
性别标识必须位于行尾，系统将自动提取姓名和性别信息进行分组
          </p>
      </div>
      
      <div className="relative">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
    placeholder="请按照以下格式输入参与者信息，每行一个：\n1.【1.0】张三 🌿\n2.【2.5】李四 🎀\n（性别标识必须在末尾，支持🌿和🎀）"
          className={cn(
            "w-full min-h-[150px] p-4 border border-gray-300 dark:border-gray-700 rounded-lg",
            "bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200",
            "focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all",
            "resize-y"
          )}
        />
      </div>
      
      <button
        onClick={handleParse}
        disabled={isParsing || !inputValue.trim()}
        className={cn(
          "w-full py-3 px-4 rounded-lg font-medium transition-all",
          "bg-blue-600 hover:bg-blue-700 text-white",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
        )}
      >
        {isParsing ? (
          <div className="flex items-center justify-center">
            <i className="fa fa-spinner fa-spin mr-2"></i>
            解析中...
          </div>
        ) : (
          <div className="flex items-center justify-center">
             <i className="fa fa-user-plus mr-2"></i>
             开始分组
           </div>
        )}
      </button>
    </div>
  );
}