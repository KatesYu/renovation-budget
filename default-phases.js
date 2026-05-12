// 默认施工进度数据 - 天津自装 128㎡ 三居室
// 时间线：2026.9月底交房 → 10月开工 → 2027.3月竣工

function gid() { return 'p_' + Math.random().toString(36).substring(2, 11); }
function tid() { return 't_' + Math.random().toString(36).substring(2, 11); }

function createDefaultPhases() {
  return [
    {
      id: gid(), name: '开工准备', icon: '📋', order: 1, open: true,
      tasks: [
        { id: tid(), name: '收房验房', status: 'pending',
          plannedStart: '2026-09-28', plannedEnd: '2026-09-29',
          actualStart: null, actualEnd: null, duration: '1-2天',
          linkedBudgetItems: [], note: '带空鼓锤、卷尺、水平仪，拍照记录所有问题',
          checklist: [
            { text: '墙面空鼓检查（用空鼓锤逐面敲击）', done: false },
            { text: '地面平整度检查', done: false },
            { text: '门窗开合顺畅及密封条检查', done: false },
            { text: '所有水龙头及下水通畅测试', done: false },
            { text: '电路每个回路通断测试', done: false },
            { text: '核对实测面积与合同一致', done: false },
            { text: '问题清单拍照+书面交物业', done: false }
          ]},
        { id: tid(), name: '量房+确定设计方案', status: 'pending',
          plannedStart: '2026-10-01', plannedEnd: '2026-10-05',
          actualStart: null, actualEnd: null, duration: '5-7天',
          linkedBudgetItems: [], note: '自己量房画草图，确定水电点位和家具尺寸',
          checklist: [] },
        { id: tid(), name: '联系各工种师傅', status: 'pending',
          plannedStart: '2026-10-01', plannedEnd: '2026-10-07',
          actualStart: null, actualEnd: null, duration: '3-7天',
          linkedBudgetItems: [], note: '分别找水电工、泥工、木工、油漆工，对比口碑和报价',
          checklist: [
            { text: '水电工确认（看之前作品+报价）', done: false },
            { text: '泥工确认（报价按面积还是按天）', done: false },
            { text: '油漆工确认', done: false },
            { text: '木工确认（或交定制厂家）', done: false }
          ]},
        { id: tid(), name: '物业报备+办施工许可', status: 'pending',
          plannedStart: '2026-10-08', plannedEnd: '2026-10-09',
          actualStart: null, actualEnd: null, duration: '1-2天',
          linkedBudgetItems: [], note: '交装修押金、办出入证、确认施工时间段',
          checklist: [] }
      ]
    },
    {
      id: gid(), name: '拆改阶段', icon: '🔨', order: 2, open: true,
      tasks: [
        { id: tid(), name: '拆墙/砌墙/铲白', status: 'pending',
          plannedStart: '2026-10-10', plannedEnd: '2026-10-14',
          actualStart: null, actualEnd: null, duration: '3-5天',
          linkedBudgetItems: [], note: '承重墙绝对不能拆！物业有结构图纸可查',
          checklist: [] },
        { id: tid(), name: '封阳台/换窗（如需）', status: 'pending',
          plannedStart: '2026-10-14', plannedEnd: '2026-10-16',
          actualStart: null, actualEnd: null, duration: '2-3天',
          linkedBudgetItems: [], note: '趁天气还行赶紧封，入冬后室外作业不方便',
          checklist: [] },
        { id: tid(), name: '建渣清运', status: 'pending',
          plannedStart: '2026-10-16', plannedEnd: '2026-10-16',
          actualStart: null, actualEnd: null, duration: '1天',
          linkedBudgetItems: [], note: '提前联系清运车，注意小区规定时间',
          checklist: [] }
      ]
    },
    {
      id: gid(), name: '水电阶段', icon: '⚡', order: 3, open: true,
      tasks: [
        { id: tid(), name: '水电交底（定位开关插座）', status: 'pending',
          plannedStart: '2026-10-18', plannedEnd: '2026-10-18',
          actualStart: null, actualEnd: null, duration: '1天',
          linkedBudgetItems: [], note: '带家具尺寸图，现场用粉笔标记每个点位',
          checklist: [
            { text: '厨房插座预留：冰箱、洗碗机、烤箱、小家电等', done: false },
            { text: '卫生间：智能马桶旁留插座、镜柜内留插座', done: false },
            { text: '每个房间预留网线口', done: false },
            { text: '空调专线（柜机4mm²、挂机2.5mm²）', done: false },
            { text: '弱电箱位置及路由器位置确认', done: false },
            { text: '洗衣机/烘干机位置上下水确认', done: false },
            { text: '燃气热水器位置水电气三路确认', done: false }
          ]},
        { id: tid(), name: '水电开槽+布管布线', status: 'pending',
          plannedStart: '2026-10-19', plannedEnd: '2026-10-28',
          actualStart: null, actualEnd: null, duration: '7-10天',
          linkedBudgetItems: [], note: '强弱电分开走，水管建议走顶方便后期检修',
          checklist: [] },
        { id: tid(), name: '🔴 水电验收+拍照存档', status: 'pending',
          plannedStart: '2026-10-29', plannedEnd: '2026-10-29',
          actualStart: null, actualEnd: null, duration: '1天',
          linkedBudgetItems: [], note: '⚠️ 最关键的隐蔽工程验收！验收后才能封槽',
          checklist: [
            { text: '水管打压测试（0.8MPa保压30分钟不掉压）', done: false },
            { text: '每个水龙头出水正常', done: false },
            { text: '下水管通水测试无堵塞', done: false },
            { text: '强电每个回路逐一测试', done: false },
            { text: '漏电保护器跳闸测试', done: false },
            { text: '强弱电间距≥30cm、交叉处有锡纸屏蔽', done: false },
            { text: '线管固定牢固，转角用弧形弯头', done: false },
            { text: '每根管内电线可抽动（未死线）', done: false },
            { text: '📸 所有水管走向拍照标注尺寸', done: false },
            { text: '📸 所有电线走向拍照标注尺寸', done: false }
          ]}
      ]
    },
    {
      id: gid(), name: '泥工阶段', icon: '🧱', order: 4, open: true,
      tasks: [
        { id: tid(), name: '防水施工+闭水试验', status: 'pending',
          plannedStart: '2026-11-01', plannedEnd: '2026-11-04',
          actualStart: null, actualEnd: null, duration: '3-4天',
          linkedBudgetItems: [], note: '11月初天津快供暖了，注意室温>5°C再施工',
          checklist: [
            { text: '卫生间地面防水涂满无遗漏', done: false },
            { text: '淋浴区墙面防水上翻≥180cm', done: false },
            { text: '其他区域墙面防水上翻≥30cm', done: false },
            { text: '门槛石位置防水加强处理', done: false },
            { text: '闭水试验蓄水≥3cm', done: false },
            { text: '48小时后楼下检查无渗漏', done: false },
            { text: '📸 防水涂刷及闭水试验拍照', done: false }
          ]},
        { id: tid(), name: '厨卫墙地砖铺贴', status: 'pending',
          plannedStart: '2026-11-05', plannedEnd: '2026-11-15',
          actualStart: null, actualEnd: null, duration: '7-10天',
          linkedBudgetItems: [], note: '先墙后地，注意花色和铺贴方向',
          checklist: [
            { text: '瓷砖充分泡水（吸水率高的砖）', done: false },
            { text: '铺贴后24h内不踩踏', done: false },
            { text: '空鼓率<5%（敲击检查）', done: false },
            { text: '缝隙均匀一致（用十字卡）', done: false },
            { text: '阴阳角垂直方正', done: false },
            { text: '地漏处坡度正确（倒水测试）', done: false }
          ]},
        { id: tid(), name: '客餐厅阳台地砖/找平', status: 'pending',
          plannedStart: '2026-11-16', plannedEnd: '2026-11-23',
          actualStart: null, actualEnd: null, duration: '5-7天',
          linkedBudgetItems: [], note: '大面积铺贴注意留缝和平整度',
          checklist: [] },
        { id: tid(), name: '过门石+窗台石安装', status: 'pending',
          plannedStart: '2026-11-24', plannedEnd: '2026-11-24',
          actualStart: null, actualEnd: null, duration: '1天',
          linkedBudgetItems: [], note: '过门石下方记得做防水',
          checklist: [] }
      ]
    },
    {
      id: gid(), name: '木工阶段', icon: '🪵', order: 5, open: true,
      tasks: [
        { id: tid(), name: '厨卫铝扣板吊顶', status: 'pending',
          plannedStart: '2026-12-01', plannedEnd: '2026-12-03',
          actualStart: null, actualEnd: null, duration: '2-3天',
          linkedBudgetItems: [], note: '预留浴霸和换气扇的位置及电源',
          checklist: [] },
        { id: tid(), name: '客餐厅石膏线/局部吊顶', status: 'pending',
          plannedStart: '2026-12-04', plannedEnd: '2026-12-06',
          actualStart: null, actualEnd: null, duration: '2-3天',
          linkedBudgetItems: [], note: '石膏线转角要对花，接缝处用石膏粉补平',
          checklist: [] }
      ]
    },
    {
      id: gid(), name: '油漆阶段', icon: '🎨', order: 6, open: true,
      tasks: [
        { id: tid(), name: '墙面基层处理（挂网+腻子）', status: 'pending',
          plannedStart: '2026-12-08', plannedEnd: '2026-12-15',
          actualStart: null, actualEnd: null, duration: '5-7天',
          linkedBudgetItems: [], note: '新旧墙交接处必须挂网防裂，腻子批2-3遍',
          checklist: [] },
        { id: tid(), name: '腻子干透+打磨', status: 'pending',
          plannedStart: '2026-12-16', plannedEnd: '2026-12-22',
          actualStart: null, actualEnd: null, duration: '5-7天',
          linkedBudgetItems: [], note: '冬季供暖期腻子干得慢，保持微通风但别大开窗',
          checklist: [] },
        { id: tid(), name: '底漆1遍+面漆2遍', status: 'pending',
          plannedStart: '2026-12-23', plannedEnd: '2027-01-05',
          actualStart: null, actualEnd: null, duration: '5-7天',
          linkedBudgetItems: [], note: '底漆不可省！面漆每遍间隔至少4小时',
          checklist: [
            { text: '底漆涂刷均匀无遗漏', done: false },
            { text: '面漆颜色与色卡一致', done: false },
            { text: '无流坠、起泡、开裂', done: false },
            { text: '阴阳角线条笔直', done: false },
            { text: '与石膏线/门套交接处干净', done: false },
            { text: '灯光下检查无明显刷痕', done: false }
          ]}
      ]
    },
    {
      id: gid(), name: '安装阶段', icon: '🔧', order: 7, open: true,
      tasks: [
        { id: tid(), name: '橱柜+台面安装', status: 'pending',
          plannedStart: '2027-01-08', plannedEnd: '2027-01-09',
          actualStart: null, actualEnd: null, duration: '1-2天',
          linkedBudgetItems: [], note: '注意12月初要复尺下单，制作周期30-45天',
          checklist: [] },
        { id: tid(), name: '室内门+门套安装', status: 'pending',
          plannedStart: '2027-01-10', plannedEnd: '2027-01-11',
          actualStart: null, actualEnd: null, duration: '1-2天',
          linkedBudgetItems: [], note: '门的制作周期20-30天，12月中旬前下单',
          checklist: [] },
        { id: tid(), name: '衣柜+玄关柜安装', status: 'pending',
          plannedStart: '2027-01-13', plannedEnd: '2027-01-14',
          actualStart: null, actualEnd: null, duration: '1-2天',
          linkedBudgetItems: [], note: '定制衣柜制作周期30-45天',
          checklist: [] },
        { id: tid(), name: '厨电安装（烟机灶+洗碗机）', status: 'pending',
          plannedStart: '2027-01-15', plannedEnd: '2027-01-15',
          actualStart: null, actualEnd: null, duration: '1天',
          linkedBudgetItems: [], note: '橱柜装完后再装厨电',
          checklist: [] },
        { id: tid(), name: '卫浴洁具安装', status: 'pending',
          plannedStart: '2027-01-18', plannedEnd: '2027-01-19',
          actualStart: null, actualEnd: null, duration: '1-2天',
          linkedBudgetItems: [], note: '马桶、花洒、浴室柜、镜柜、淋浴隔断',
          checklist: [
            { text: '马桶排污口密封、不晃动', done: false },
            { text: '花洒出水正常、冷热水正确', done: false },
            { text: '台盆下水不漏', done: false },
            { text: '淋浴隔断玻璃稳固', done: false }
          ]},
        { id: tid(), name: '开关插座+灯具安装', status: 'pending',
          plannedStart: '2027-01-20', plannedEnd: '2027-01-21',
          actualStart: null, actualEnd: null, duration: '1-2天',
          linkedBudgetItems: [], note: '逐个测试每个开关和插座',
          checklist: [] },
        { id: tid(), name: '热水器+净水器安装', status: 'pending',
          plannedStart: '2027-01-22', plannedEnd: '2027-01-22',
          actualStart: null, actualEnd: null, duration: '1天',
          linkedBudgetItems: [], note: '燃气热水器需要燃气公司通气后才能调试',
          checklist: [] },
        { id: tid(), name: '空调安装（柜机+挂机）', status: 'pending',
          plannedStart: '2027-02-01', plannedEnd: '2027-02-01',
          actualStart: null, actualEnd: null, duration: '1天',
          linkedBudgetItems: [], note: '外机位置提前和物业确认',
          checklist: [] }
      ]
    },
    {
      id: gid(), name: '软装收尾', icon: '🛋️', order: 8, open: true,
      tasks: [
        { id: tid(), name: '窗帘测量+安装', status: 'pending',
          plannedStart: '2027-02-05', plannedEnd: '2027-02-07',
          actualStart: null, actualEnd: null, duration: '2-3天',
          linkedBudgetItems: [], note: '提前2周测量下单',
          checklist: [] },
        { id: tid(), name: '成品家具进场', status: 'pending',
          plannedStart: '2027-02-10', plannedEnd: '2027-02-12',
          actualStart: null, actualEnd: null, duration: '2-3天',
          linkedBudgetItems: [], note: '沙发、餐桌椅、床、床垫、电视柜茶几等',
          checklist: [] },
        { id: tid(), name: '家电进场', status: 'pending',
          plannedStart: '2027-02-15', plannedEnd: '2027-02-16',
          actualStart: null, actualEnd: null, duration: '1-2天',
          linkedBudgetItems: [], note: '冰箱、洗衣机烘干机、电视、扫地机等',
          checklist: [] },
        { id: tid(), name: '全屋深度保洁', status: 'pending',
          plannedStart: '2027-02-20', plannedEnd: '2027-02-21',
          actualStart: null, actualEnd: null, duration: '1-2天',
          linkedBudgetItems: [], note: '请专业保洁，约200-400元',
          checklist: [] }
      ]
    },
    {
      id: gid(), name: '通风入住', icon: '🏠', order: 9, open: true,
      tasks: [
        { id: tid(), name: '集中开窗通风', status: 'pending',
          plannedStart: '2027-03-01', plannedEnd: '2027-05-31',
          actualStart: null, actualEnd: null, duration: '2-3个月',
          linkedBudgetItems: [], note: '3月停暖后正好春天开窗通风，效果最好',
          checklist: [] },
        { id: tid(), name: '甲醛检测', status: 'pending',
          plannedStart: '2027-05-15', plannedEnd: '2027-05-15',
          actualStart: null, actualEnd: null, duration: '1天',
          linkedBudgetItems: [], note: '建议找CMA认证机构检测，约300-500元',
          checklist: [
            { text: '甲醛≤0.08mg/m³', done: false },
            { text: 'TVOC≤0.6mg/m³', done: false },
            { text: '苯≤0.09mg/m³', done: false }
          ]},
        { id: tid(), name: '最终验收+入住', status: 'pending',
          plannedStart: '2027-06-01', plannedEnd: '2027-06-03',
          actualStart: null, actualEnd: null, duration: '2-3天',
          linkedBudgetItems: [], note: '全家一起检查，列出整改清单',
          checklist: [
            { text: '所有开关插座功能正常', done: false },
            { text: '所有水龙头无渗漏', done: false },
            { text: '所有门窗开合顺畅', done: false },
            { text: '墙面无开裂脱落', done: false },
            { text: '地砖无空鼓松动', done: false },
            { text: '定制柜门铰链顺畅', done: false },
            { text: '所有家电运行正常', done: false }
          ]}
      ]
    }
  ];
}

module.exports = { createDefaultPhases };
