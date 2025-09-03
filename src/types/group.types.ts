/**
 * 参与者类型定义
 * @property id - 唯一标识符
 * @property name - 参与者姓名
 * @property gender - 性别标识 ('male' | 'female')
 */
export interface Participant {
  id: string;
  name: string;
  gender: 'male' | 'female';
}

/**
 * 组别类型定义
 * @property id - 组唯一标识符
 * @property name - 组名称
 * @property members - 组成员列表
 */
export interface Group {
  id: string;
  name: string;
  members: Participant[];
}

/**
 * 分组历史记录类型定义
 * @property id - 历史记录唯一ID
 * @property timestamp - 创建时间戳
 * @property groupSize - 当时设置的每组人数
 * @property groups - 分组结果
 * @property participants - 参与人员列表
 * @property title - 可选标题
 */
export interface GroupHistory {
  id: string;
  timestamp: Date;
  groupSize: number;
  groups: Group[];
  participants: Participant[];
  title?: string;
}

/**
 * 手动分组配置
 */
export interface ManualGroup {
  id: string;
  name: string;
  members: Participant[];
}

/**
 * 分组配置选项
 */
export interface GroupingOptions {
  groupSize: number;
  balanceGender: boolean; // 是否按性别平衡分组
}