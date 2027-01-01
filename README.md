# 夜迹 · SleepEtch

放下手机去睡，明早再看看昨晚睡了多久。

夜迹用锁屏、解锁和使用间隔估算睡眠。拿不准的时段留给你确认，数据只保存在手机上。无需账号、网络或手环。

**简体中文** · [繁體中文](docs/README.zh-Hant.md) · [English](docs/README.en.md) · [日本語](docs/README.ja.md) · [한국어](docs/README.ko.md) · [Français](docs/README.fr.md) · [Deutsch](docs/README.de.md) · [Italiano](docs/README.it.md) · [Español](docs/README.es.md) · [Português (Brasil)](docs/README.pt-BR.md) · [Polski](docs/README.pl.md) · [Русский](docs/README.ru.md)

**[下载 Android 版 · 1.0.0-rc2](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2.apk)**　·　[五款图标与校验值](https://github.com/RoaringTomatoe/SleepEtch/releases/tag/v1.0.0-rc2)　·　[历史版本](https://github.com/RoaringTomatoe/SleepEtch/releases)

<p align="center">
  <img src="docs/morning.png" width="32%" alt="清晨的湖面与昨晚的睡眠时长">
  <img src="docs/sky.png" width="32%" alt="预览黄昏时分的天空">
  <img src="docs/evening.png" width="32%" alt="夜晚的小屋与七天睡眠趋势">
</p>

<p align="center">清晨、黄昏和夜晚 · 界面使用演示数据</p>

## 选一个桌面图标

Android 10 及以上，五个包功能相同，**只装一个**。默认下载是原版月亮。如果桌面始终沿用安装包图标，直接选喜欢的版本即可。

| 原版 | 潮汐 | 初曦 | 眠狐 | 星轨 |
| :---: | :---: | :---: | :---: | :---: |
| 🌙 | <img src="app/src/main/res/drawable-nodpi/icon_tide.webp" width="76" alt="潮汐"> | <img src="app/src/main/res/drawable-nodpi/icon_dawn.webp" width="76" alt="初曦"> | <img src="app/src/main/res/drawable-nodpi/icon_fox.webp" width="76" alt="眠狐"> | <img src="app/src/main/res/drawable-nodpi/icon_orbit.webp" width="76" alt="星轨"> |
| [原版 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2.apk) | [潮汐 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2-Tide.apk) | [初曦 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2-Dawn.apk) | [眠狐 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2-Fox.apk) | [星轨 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2-Orbit.apk) |

1. 在「设置 → 桌面图标」里选好样式，点「保存」。夜迹会检查系统是否只启用了所选入口。桌面刷新时间和图标位置由启动器决定。
2. 如果最近任务已变、桌面没变，重新打开「桌面图标」，点「添加或更新桌面快捷方式」。首次添加需在支持的桌面上确认。快捷方式会和原图标并存，可能带角标。
3. 系统「应用信息」通常显示安装包图标。想让这里也用新样式，请选上表中对应的 APK。部分系统限制同版本覆盖安装，建议升级前选定。无需清空桌面数据。

## 安装与迁移

- **从 1.0 RC1 升级**　直接覆盖安装并打开一次，保留原有记录。RC2 仍使用测试包名 `cn.yeji.sleepetch.review`，与 RC1 签名相同。建议先导出 JSON 备份。
- **从 0.4.0 或 0.5.0 正式版迁移**　先保留旧应用并导出全部数据。新应用独立安装，在首次语言页导入 JSON，再授予使用情况访问权限。核对记录后再决定是否移除旧版。

## 每天怎么用

- **醒来后**　查看按醒来日期归档的睡眠。点日期回看，点记录确认或修正。补记用小时、分钟双列滚轮，跨午夜会自动推算前一天。误删补记后有 5 秒可以撤销。
- **遇到漏记**　在「记录状态」重新分析近七天，手动修正优先。系统没有提供的事件需要自己补记。
- **看变化**　切换 7 天或 30 天趋势，双指缩放睡眠节律，长按查看时段。无记录的日期不计入均值。年度回顾可以保存为图片。
- **按喜好调整**　天空随当地时间分六个时段变化，支持固定日夜主题、减少动态效果和关闭滚轮触感。界面提供 12 种语言。

夜迹适合放下手机后很快入睡、醒来就拿起手机的人。睡前看纸书、醒后很久才解锁都可能让估算偏长。夜迹不能测量睡眠分期或判断睡眠质量。

### 首次使用

1. 确认语言。首次打开会按系统首选语言提问，直接点「确认并继续」即可保持跟随系统。想固定一种语言，先点语言卡片，选好并预览后再确认。没有匹配的语言时使用英语。
2. 选择通常入睡和起床的时间。可以跨午夜，也可以设置成白天。
3. 选择白天如何记录。下方有三种模式的说明。
4. 在示例上长按半秒，试试把睡眠改成待机。练习不影响真实数据。
5. 允许使用情况访问，返回后就会读取本机记录。也可以跳过授权，手动补记。

<p><img src="docs/start.png" alt="Language" width="32%"> <img src="docs/work.png" alt="Daytime" width="32%"></p>

新装和从旧版升级后，主题默认跟随系统。设置里可以固定日间或夜间，首页的日月图标也会切到固定模式。旧版已完成引导的用户可以在设置里修改语言和白天模式。应用内语言独立于 Android 桌面名称，后者跟随系统。

## 白天怎么记录

在「设置 → 睡眠识别 → 白天怎么记录」里修改。不改时沿用「先问我」。

| 选择 | 如果 13:00 锁屏，14:00 解锁 |
| --- | --- |
| 我有固定工作时间 | 假如设了 09:00 到 18:00，整段在班内，记作待机，不弹窗。若真的午睡了，长按改选「睡了」 |
| 我白天也可能睡觉 | 假如通常夜间睡、候选阈值为 45 分钟，这一小时会自动计入睡眠。长按可以改回待机 |
| 先问我 | 作息外的这段会等待确认，不计入睡眠，直到你选择「睡了」 |

工作时段每天重复，可以跨午夜。只覆盖部分工作时间时按普通规则判断。午睡模式只对完全处于通常睡眠时段外、时长达到设定下限且不超过 13 小时、开始有熄屏或锁屏、结束有明确使用信号的候选自动计时。其余片段仍按常规规则判断。切换模式会重新计算保留期内的自动记录，手动确认优先。

首页按醒来日期累计时长，起止时间取最长一段。点日历或趋势图查看其他日期，长按记录可修改。设置里的演示与真实睡眠数据隔离。

## 什么时候能看到昨晚的记录

假设你设的是 23:00 到 08:00，昨晚 22:40 放下手机并锁屏，今天 06:10 解锁。打开夜迹时，只要系统有足够的使用记录，就能估算出这段 **7 小时 30 分钟**的睡眠。无需等到 08:00，也无需清后台。

| 场景 | 夜迹会做什么 |
| --- | --- |
| 打开应用、切回前台或点组件进入 | 自动补读系统事件并重新计算。首页也可以手动刷新 |
| 桌面有至少一个夜迹组件 | 向 Android 申请每 30 分钟运行一次后台任务。成功取数后重新计算，内容变化时更新组件 |
| 桌面没有夜迹组件 | 申请每 6 小时补读一次，减少后台工作 |
| 改选片段、补记或切换主题 | 在应用内直接更新组件，无需等下一轮后台任务 |

**后台间隔由系统调度，可能延后。** 省电模式、厂商后台限制、重启或强行停止应用都会影响刷新。想马上查看，可以点组件打开夜迹。若仍没有记录，请检查设置里的使用情况权限和最近读取时间。一直停留在同一页面时，可点刷新获取新数据。

### 桌面小组件

![两种尺寸的日间与夜间组件](docs/widgets.png)

长按桌面空白处，在小组件列表里找到夜迹。**1d** 默认 2×2，显示当天合计、主要时段或待确认提醒。**7d** 默认 4×2，多一张近七天趋势图。两款均可调整大小，实际占格由桌面启动器决定。添加后，能看到桌面的人也能看到这些信息。

## 夜迹怎么判断

- **看使用间隔。** 解锁、用户交互、快捷操作和符合条件的应用前台事件都能作为线索。单独亮屏不会截断睡眠。充电时屏幕一直亮着，系统又没有交互记录，夜迹很难区分睡着与看视频，会把有疑问的时段留给你确认。
- **作息只作参考。** 默认把 45 分钟至 18 小时的间隔列为候选。下限可选 20、30、45、60 或 90 分钟。间隔持续 3 至 13 小时、至少一半落在通常作息内、开始附近有锁屏或熄屏、结束有明确使用信号时，自动计入睡眠。
- **保留你的判断。** 未被作息或白天规则明确分类的候选会进入待确认。打开应用时，夜迹可就近 24 小时内的片段问「你睡着了吗？」。选「睡了」计入睡眠，选「没睡」记为正常待机。选择稍后再问会推迟三小时。手动修正优先。
- **处理半夜看手机。** 放下手机后 8 分钟内的锁屏或熄屏可修正起点。短暂使用不超过 5 分钟又很快锁屏，符合条件时会合并前后两段，短暂查看时间也会计入。跨关机或重启的间隔不会合并。没有结束事件时继续等待，后台刷新本身不会算作醒来。
- **谨慎询问通宵。** 只有设定的夜间作息符合条件、持续有交互证据，又没有对应睡眠或待确认片段时，才会在通常起床后 1 到 10 小时内问「昨晚没睡吗？」。同一天最多主动问一次。确认没睡后会短暂显示「记得休息」，也可选「睡了，补记」。没有记录的日期不会按零小时计入均值。

## 数据与隐私

夜迹使用 Android 使用情况访问权限和恢复周期任务所需的开机权限，没有网络权限、广告或分析 SDK。它不调用麦克风、定位或运动传感器。自动采集只保存事件时间和类型，不保存应用名称或内容。进入夜迹或手动刷新也会补上一条本次操作的交互记录。

首次最多向系统请求最近 5 天的事件。后续从上次读取前 15 分钟开始补读，单次最多回看 5 天，按秒和事件类型去重。系统保留的历史不足时可能缺段。SQLite 在同步时清理超过 33 天的事件，界面展示最近 30 个日历日。作息、确认结果和外观保存在本机偏好中。日期以设备当前时区为准。

- **导出全部数据**会通过系统文件选择器保存未加密的 JSON，包括仍保留的事件、偏好、校正和汇总。事件的两列依次是 Unix 毫秒时间戳和 Android 事件类型。可在新安装的首次语言确认页导入 受支持版本导出的完整文件，包括 RC1 与 RC2。导入保留仍在滚动窗口内的事件、个人设置、作息和修正，历史统计由应用重新计算。请留意保存位置，避免公开包含真实作息的文件。
- **删除全部数据**会清空夜迹的记录、偏好和组件快照，取消后台任务。应用保留清除时刻，避免再次导入更早的事件。系统使用情况、权限和已导出的文件由用户另行管理。仅撤销权限不会删除已有记录。

年度回顾默认使用最近 30 天内的记录。可选的年度摘要保存本年和上年的每日时长、主睡眠起止分钟和小睡次数。长时间未打开应用可能缺少部分日期。关闭并确认会删除额外摘要。另存到 `Pictures/SleepEtch` 的图片由系统相册管理。

## 构建与验证

可在 Android Studio 打开工程。使用 AGP 8.7.3、Gradle 8.9、JDK 17 和 Android SDK 35，仓库未附 Gradle Wrapper。

动效界面源码位于 `motion/`，仓库包含可离线运行的 `app/src/main/assets/motion.js`。修改 JSX 或动效样式后执行 `cd motion && npm ci && npm run build` 并回到项目根目录。Gradle 构建沿用正式包名，指定 `-Preview` 可构建独立测试包。下方的脚本默认使用独立测试包名。自建签名无法覆盖其他签名的安装包。

Linux 上也可以用 JDK 17 或 21、SDK Platform 35、Build Tools 35.0.0 和 zip 独立构建。配置好 `ANDROID_HOME` 后执行下列命令。首次运行会在本机生成测试签名，源码中不附带私钥。

```sh
bash build.sh
# 可选的安装包图标为 moon、tide、dawn、fox、orbit
ICON_STYLE=tide bash build.sh
adb install -r build/local/SleepEtch.apk
```

可用环境变量 `BT` 和 `JAR` 分别指定 Build Tools 目录和 android.jar。原生代码位于 `app/src/main/java/cn/yeji/night`，页面和前台算法位于 `app/src/main/assets`。插画源文件位于 `art`，可运行 `python art/render.py` 重新生成背景。

以下测试需要 Node.js 和 JDK。界面测试另需 Python、Playwright 和 Chromium，可用 `CHROMIUM` 指定浏览器路径。

```sh
TZ=Asia/Shanghai node --test tests/*.test.js
node tests/parity.js
python preview.py
python tests/ui.py
python tests/languages.py
python tests/features.py
python tests/welcome.py
python tests/trends.py
python tests/usage.py
# 先运行 bash build.sh，再验证 APK 内的页面资源
python tests/motion.py
python tests/release.py
python tests/icons.py
```

本版通过 33 项算法测试和 4 个时区的 1,000 组前后台计算对照。界面回归覆盖 12 种语言、两种主题、两种屏幕宽度、确认与修正、导出与清除流程。浏览器测试使用模拟桥接，不能代替 Android 设备测试。

## 反馈问题

建议附上 Android 版本、手机型号、桌面名称、当时的操作、预期时间与实际显示时间。同步异常时请注明是否开着省电模式、点开应用后是否恢复。请勿在公开问题中上传完整导出文件或带有个人信息的截图。

## 关于夜迹

**产品创意与改进建议**由 [@RoaringTomatoe](https://github.com/RoaringTomatoe) 提出。

**程序开发与美术设计**由 ChatGPT 完成，包括睡眠估算逻辑、Android 应用、界面、昼夜插画与桌面小组件。
