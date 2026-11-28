/** Editorial summaries synced from upstream CHANGELOG.md and CHANGELOG_EN.md. */
export interface ChangelogEntry {
  version: string;
  date: string;
  en: string[];
  'zh-CN': string[];
}

export const changelog: ChangelogEntry[] = [
  {
    version: '1.2.1',
    date: '2026-11-28',
    en: [
      'Faster, more responsive mail syncing: multiple folders now sync concurrently, prioritizing the folder you are currently viewing and newest messages first while automatically adapting connection limits to each mail provider.',
      'Incoming messages now stream smoothly into the list as they arrive, significantly reducing lag as large mailboxes grow and preventing messages from disappearing while scrolling through pages.',
      'Official Linux x64 desktop support with DEB, RPM, and AppImage packages.',
      'Fixed clicking native macOS system notifications failing to bring NextMail to the front or jump to the corresponding message; clicking either banners or Notification Center history now restores the app from background, minimized, or tray states and opens the message.',
    ],
    'zh-CN': [
      '全面优化邮件同步速度与流畅度：支持多个文件夹同时同步，优先同步当前正在查看的文件夹及最新邮件，并根据邮箱服务商承受能力自动调整连接数，减少同步大型邮箱时的等待。',
      '新邮件在收取过程中逐封流畅加入列表，大幅改善同步期间列表变长后的滚动与操作卡顿，同时不再在翻页时意外丢失列表顶部邮件。',
      '正式支持 Linux x64 桌面平台，提供 DEB、RPM 与 AppImage 安装包。',
      '修复 macOS 原生系统通知点击后无法唤起应用及无法跳转到对应邮件的问题；无论应用在后台、最小化还是隐藏在托盘，点击横幅或通知中心历史通知均可直接打开 NextMail 并定位到对应邮件。',
    ],
  },
  {
    version: '1.1.1',
    date: '2026-10-29',
    en: [
      'Clicking a system new-mail notification restores NextMail and opens the corresponding message. A summary notification opens the last message in that batch.',
      'On Windows, only clicks on currently displayed banners are supported. Notification Center history and locating a message after the app has fully quit are not supported.',
      'Fixed development startup after upgrading dependencies.',
    ],
    'zh-CN': [
      '点击系统新邮件通知即可回到 NextMail 并打开对应邮件；多封邮件的汇总通知会打开该批最后一封。',
      'Windows 下支持点击正在显示的通知横幅；暂不支持从通知中心的历史通知定位邮件，也不支持在应用完全退出后通过通知启动并定位邮件。',
      '修复升级后开发调试无法启动的问题。',
    ],
  },
  {
    version: '1.1.0',
    date: '2026-10-29',
    en: [
      "Added optional system notifications, with a count summary or the last new message's preview when multiple messages arrive.",
      'Expanded mail-server discovery for common providers and custom domains.',
      'Fixed theme and UI issues.',
      'Fixed template and signature editor windows failing to open.',
    ],
    'zh-CN': [
      '支持系统新邮件通知，可在设置中开启；一次收取多封邮件时，默认汇总显示新邮件数量，也可选择只显示最后一封新邮件摘要。',
      '扩展邮箱服务器自动识别：常见邮箱直接识别，企业自有域名根据邮件服务商匹配收发信设置，让添加账户更方便。',
      '修复多处 UI 与主题适配问题。',
      '修复添加模板和添加签名窗口无法正常打开的问题。',
    ],
  },
  {
    version: '1.0.1',
    date: '2026-10-29',
    en: [
      'Introduced Nova as the default interface style, with Lyra still available through visual style previews in settings.',
      'Added drag-and-drop for single or multiple messages into folders and favorites.',
      'Improved folder sorting previews and simplified navigation selection styles.',
    ],
    'zh-CN': [
      '新增默认 Nova 界面风格，外观更紧凑、圆角更柔和；保留硬朗的 Lyra 风格，可在设置中通过预览卡直观对比并切换。',
      '支持将单封或多选邮件拖入文件夹及收藏夹入口，整理邮件更加便捷。',
      '优化文件夹拖动排序，预览半透明并跟随鼠标，排序提示更清晰；拖动时不再反复触发其他文件夹的悬停效果。',
      '简化文件夹和设置导航的选中样式，移除左侧线条，让设置列表排列更紧凑。',
    ],
  },
  {
    version: '1.0.0',
    date: '2026-10-27',
    en: [
      'Redesigned the rich-text composer, adding system font previews, custom sizes, and more text colors.',
      'Added editing and resending sent messages, and improved preservation of server drafts.',
      'Refined light and dark UI across the workspace.',
      'Fixed long waits when searching with three or more characters across both the current folder and the full account.',
    ],
    'zh-CN': [
      '重新设计写信编辑器，常用操作一目了然，支持系统字体预览、自定义字号和丰富的文字配色，并改善空白区域与退格删除体验。',
      '已发送邮件支持“再次编辑”，可保留正文样式、附件和可恢复的收件信息后再次发送；打开服务器草稿时也能更完整地保留原有内容与样式。',
      '更新整体界面为简洁利落的明暗风格，设置改用滑块开关，列表排列更紧凑；优化标题栏按钮、附件配色和文件夹拖动排序提示。',
      '大幅提升邮件搜索速度，修复输入三个及以上字符时长时间等待的问题，当前文件夹和全部文件夹搜索均可受益。',
    ],
  },
  {
    version: '0.9.0',
    date: '2026-09-12',
    en: [
      'Prepare a short plain-text preview when new messages arrive, with stable list height and no automatic full-body or attachment download.',
      'Refined English and Chinese UI, system appearance defaults, icons, and title-bar styling.',
    ],
    'zh-CN': [
      '收取新邮件时会提前准备简短的纯文本预览；没有纯文本时显示稳定占位，避免列表内容随后跳动，同时仍不会自动下载完整正文或附件。',
      '整理中英文界面与整体外观，默认跟随系统颜色，并统一图标主题色和标题栏风格。',
    ],
  },
  {
    version: '0.8.8',
    date: '2026-09-11',
    en: [
      'Bounded virtual-list measurements, observers, body-query caches, and incoming event pressure during large syncs.',
      'Added safer error classification and structured, redacted logging.',
      'Fixed accumulated measurement-cache memory growth and repeated background preference errors.',
    ],
    'zh-CN': [
      '大型邮箱同步时清理离开邮件列表的虚拟测量、DOM 观察和正文查询缓存，精准刷新正文变化，并限制进度事件和到达队列的前端压力。',
      '后端错误统一进行安全分类和结构化记录，日志增加脱敏、限流、有界队列和退出刷新；前端提示显示可理解的失败原因与稳定错误码。',
      '修复固定数量邮件列表在持续换页时因旧邮件测量缓存不断累积而造成的内存增长路径。',
      '修复账户配置保存等后台失败反复弹出无原因错误的问题；同类后台偏好保存失败在恢复前只提示一次，主动操作保留明确错误反馈。',
    ],
  },
  {
    version: '0.8.7',
    date: '2026-09-11',
    en: [
      'Added a process-only bilingual demo mode with fictional business messages.',
      'Introduced virtualized lists and bounded per-frame arrival handling, alongside reusable sync sessions.',
      'Updated project screenshots and app icon layout.',
      'Added recovery for non-standard BODYSTRUCTURE responses during folder sync.',
    ],
    'zh-CN': [
      '新增仅本次进程有效的隐藏演示模式，提供双语虚构商务账户、联系人和多种类型的演示邮件，并支持通过 Ctrl+L / Cmd+L 切换演示语言。',
      '完整同步使用三条动态分配 UID 批次的工作会话，并保留一条交互会话；健康同步连接可在短时间内经 NOOP 检查后复用，减少重复登录和批次等待。',
      '邮件列表改用虚拟化渲染，并以有界队列按动画帧逐封接收新邮件，降低大型邮箱同步时的 DOM 数量和事件积压风险。',
      '更新中英文项目截图，补充 MIT 许可证，并整理应用图标资源位置。',
      '修复部分邮箱返回非标准 BODYSTRUCTURE 后污染连接并导致后续文件夹同步失败的问题；受影响账户会在新连接上自动降级继续同步。',
      '点击未读邮件后不再在邮件列表行显示云端同步图标，后台已读同步与异常退出恢复保持不变。',
    ],
  },
  {
    version: '0.8.6',
    date: '2026-09-08',
    en: [
      'Added account-scoped contact group management, including creation, renaming, deletion, search, and member selection.',
      'Added group-name completion in To, Cc, and Bcc fields, with duplicate-address removal and keyboard navigation.',
    ],
    'zh-CN': [
      '联系人页面新增分组管理入口，支持在当前账户内创建、改名和删除分组，并通过搜索、分页和“仅看已选”管理成员。',
      '写信和模板的收件人、抄送、密送地址栏支持按分组名称补全，选中后一次加入整组联系人，并自动去掉当前栏中的重复地址。',
      '分组编辑提供未保存修改提醒和并发修改检查，删除分组时保留联系人。',
      '地址补全支持含空格的名称搜索、方向键与 Enter 选择、Escape 收起；候选较多时可滚动，并根据窗口剩余空间调整展开方向。',
    ],
  },
];
