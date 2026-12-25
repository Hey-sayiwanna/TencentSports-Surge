
# TencentSports-Surge

腾讯体育 iPhone / iPad App 的 Surge 去广告模块（另有 Loon 插件）。主要用于去除开屏广告、首页信息流强插广告、社区文章底部广告、赛事页横幅/组件广告和体育会员弹窗等内容。需卸载重装软件哦！！！

> [!IMPORTANT]
> 首次启用本模块时，请先 **卸载并重新安装腾讯体育 App**，以确保清除 App 本地缓存。
> 完成后，请安装并信任 Surge MITM 证书，开启 HTTPS 解密，并开启屏蔽 QUIC。

## 一、基础模块引用

> [!CAUTION]
> 以下两个基础模块引用自 @QingRex 的 [LoonKissSurge](https://github.com/QingRex/LoonKissSurge) / [surge.qingr.moe](https://surge.qingr.moe/) 项目，不属于本仓库原创内容。建议先安装并在 Surge 模块列表中保持优先生效，以去除视频播放前60秒广告

广告平台拦截器（腾讯体育兼容版）：

```text
https://raw.githubusercontent.com/Hey-sayiwanna/TencentSports-Surge/main/AdPlatformBlocker_TencentSports.sgmodule
```

> [!WARNING]
> 请使用上面的兼容版，并**关闭原版「广告平台拦截器」**。兼容版删除了有关腾讯体育播放的一行，以及 48 条会干扰部分 App 启动的通用广告联盟规则，其余规则与原版一致；

HTTPDNS拦截器.beta.sgmodule：

```text
https://raw.githubusercontent.com/QingRex/LoonKissSurge/refs/heads/main/Surge/Beta/HTTPDNS%E6%8B%A6%E6%88%AA%E5%99%A8.beta.sgmodule
```

## 二、安装

一键安装页面（包含两个基础模块和Surge模块）：https://hey-sayiwanna.github.io/TencentSports-Surge/

基础模块安装完成后，在 Surge 中通过模块链接安装本模块：

```text
https://raw.githubusercontent.com/Hey-sayiwanna/TencentSports-Surge/main/TencentSportsAdBlock.sgmodule
```

Loon 插件链接（测试）：

```text
https://raw.githubusercontent.com/Hey-sayiwanna/TencentSports-Surge/main/TencentSportsAdBlock.plugin
```

> [!NOTE]
> Loon 插件功能和 Surge 模块一致。「底部会员」「推荐服务」两个选项在 Loon 插件的参数里直接点选。Loon 暂无前置基础模块，视频贴片广告由插件本地返回空响应处理；如果另外装了原版「广告平台拦截器」插件，看视频起播可能会多等约 8 秒。

Quantumult X / 圈x 测试配置链接：

```text
https://raw.githubusercontent.com/Hey-sayiwanna/TencentSports-Surge/main/TencentSportsAdBlock.conf
```


## 三、更新日志

### v1.6.0 · 2026-12-18

- 修复开屏广告漏出：接管新版开屏 SDK 的 `iacc.qq.com` 二进制通道（关闭 `0x01f9e9` 开屏总控并将超时归零，拆解 `0x01626c` 内嵌 tRPC 清空 `GetSplashRealtimePoll` 实时开屏与 `GetSplashPreload` 预下载排期，自动覆盖清除本地旧开屏缓存，同时完整兼容腾讯视频 JCE 接口）。
- 补齐广点通开屏素材域名（`pgdt.gtimg.cn`、`adsmind.gdtimg.com` 等）与 `iacc.stgw.qq.com` 的 `REJECT-NO-DROP` 规则，Loon 单装本插件不再漏开屏素材、不触发高频命中静默干等。

### v1.5.0 · 2026-12-17

- 新增 Loon 插件 `TencentSportsAdBlock.plugin`：去广告功能与 Surge 模块一致，「底部会员」「推荐服务」在插件参数里选择；视频贴片广告本地回空，不拦 VIP 播放授权 fairplay.l.qq.com。
- 脚本兼容 Loon 的参数格式，Surge 效果不变。

### v1.4.1 · 2026-12-02

- 提速：config.ab 的 UA 判断脚本改用 JSC 引擎，腾讯视频冷启动不再被它卡 1.5 秒左右。
- 修复：不再拦截 fairplay.l.qq.com（VIP 视频播放授权）。

### v1.4.0 · 2026-12-01

- 新增首页顶栏与赛程卡片净化：移除首页右上角「金币 / 游戏」入口图标，清空顶部搜索框滚动热词，去除热门赛程卡片上的广告标签。
- 新增个人中心精简与 `推荐服务` 模块参数：精简个人中心，支持通过 Surge 模块参数，自定义个人中心底部「推荐服务」（`0`=全部保留，`1`=仅去除体育商城，`2`=整块全部去除）。
- 新增底部会员栏 `底部会员` 模块参数：支持通过 Surge 模块参数切换底部会员栏（`0`=彻底去掉会员栏，底栏精简为 4 栏；`1`=保留会员栏，去除会员图标多余广告，切换后需连续后台重启两次 App 生效）；
- 新增直播间浮窗小广告清理：移除比赛直播间右下角活动 浮窗小广告，保留「竞猜」挂件。
- 移除 v1.3.1版本设置，统一交由用户自身的 DNS 策略解析。

### v1.3.1 · 2026-10-29

- 修复首页长时间转圈 / 加载慢：腾讯域名改由系统 DNS（当前 Wi-Fi 或运营商分配的 DNS）解析。

### v1.3.0 · 2026-10-28

- 修复视频起播慢：回放 / 直播点击后固定卡约 8 秒才出画。原因是视频广告请求被原版广告平台拦截器在 DNS 阶段拦截，播放器需等待广告超时。
- 升级方法：在 Surge 模块页更新本模块，安装兼容版并关闭原版广告平台拦截器，然后强制退出腾讯体育重新打开。

### v1.2.0 · 2026-07-04

- 修复世界杯及赛事栏目 PageCard 强制弹窗。v1.1.1接口抓取错误，现已更新接口。
- Surge 与 Quantumult X 配置已同步更新。
### v1.1.2 · 2026-07-03

- 新增首页“做任务免费看比赛 / 看广告得会员”金币任务弹层清理。
- Surge 与 Quantumult X 配置已同步更新。
### v1.1.1 · 2026-07-02

- 新增首页原生活动强制弹窗清理：该类首页活动弹窗具有一次性展示特征，定位难度较高，本次实现统一清理。
- Surge 与 Quantumult X 配置已同步更新。

### v1.1.0 · 2026-07-01

- 新增首页会员推广清理：移除首页置顶的“新用户首开特惠 / 立即开通”运营推广位。
- 新增通用全屏图片跳转弹窗处理：关闭游戏及运营推广弹窗，例如“仙逆战天道”等。
- 优化脚本职责划分：
  - TencentSportsAdBlock.js 仅处理首页信息流、社区文章、赛事页和首页会员推广等常规广告；
  - TencentSportsFloatBlock.js 仅处理比赛页横幅、首页悬浮入口和独立全屏运营弹窗。
- 每个接口响应仅由一个脚本处理，避免多个脚本同时改写同一响应导致规则覆盖、广告失效或重新出现。

### v1.0.0 · 2026-06-29

- 将原先分散的首页信息流、社区文章、赛事横幅、悬浮活动入口和会员弹窗等五个外部脚本整合精简。
- 模块最终仅保留两个外部脚本：
  - TencentSportsAdBlock.js：处理首页信息流、文章页、赛事页及会员相关广告；
  - TencentSportsFloatBlock.js：处理比赛页横幅和首页悬浮运营组件。
- 提供统一的 TencentSportsAdBlock.sgmodule 作为 Surge 安装入口，降低外部脚本数量，便于后续更新和排查规则。

### Surge 更新方式

本项目脚本与模块文件会持续更新；发现广告重新出现、模块新增功能或规则修复后，按以下方式更新：

1. 打开 Surge，进入 **模块** 页面。
2. 找到“Hey腾讯体育！”模块。
3. 点击模块右侧的“立即更新”按钮，即可完成更新。

> [!WARNING]
> `TencentSportsAdBlock.js` 与 `TencentSportsFloatBlock.js` 已设置自动更新，检查周期约为 6 小时。
>
> 但当更新涉及模块本身的 MITM 域名、接口匹配规则或新增脚本时，需要在 Surge 模块页面手动更新本模块，随后强制退出并重新打开腾讯体育。
   
## 四、适用范围

| 软件 | 前置模块 | 本模块 |
| --- | --- | --- |
| surge | ✅ | ✅ |
| 圈x | ❌ | 测试 |
| loon | ❌ | 测试 |


> [!TIP]
> **关于前置基础模块与多平台适配说明**
>
> 前置基础模块可拦截腾讯体育视频播放前约 60 秒广告，与本项目模块配合使用，以获得更完整的去广告效果。
>
> 前置基础模块由原作者维护，目前主要适配 **Surge** 与 **Stash**，本项目不对其进行二次适配。
>
> **Loon** 插件为测试版，按 Surge 模块逐条改写，欢迎反馈。相关去广告接口字段、响应结构与处理逻辑已整理至 `去广告原理代码参考` 文件夹，供其他平台规则爱好者参考、改写与自行适配。
>
> **Quantumult X** 与 Surge 的规则结构较为接近，因此本项目提供 Quantumult X 测试链接，用户可根据自身环境自行测试可用性。



## 五、相关文件说明

| 文件 | 作用 |
| --- | --- |
| `TencentSportsAdBlock.sgmodule` | Surge 模块文件，安装本项目时的使用入口。 |
| `TencentSportsAdBlock.js` | 本项目核心去广告脚本，负责处理腾讯体育主要广告响应：清理开屏、视频前置、信息流、文章、赛事组件等广告字段。 |
| `TencentSportsFloatBlock.js` | 本项目辅助去广告脚本，负责处理浮层、弹窗、悬浮运营位等页面组件 |
| `AdPlatformBlocker_TencentSports.sgmodule` | 广告平台拦截器腾讯体育兼容版（基于 QingRex/LoonKissSurge，删除 `l.qq.com` 的 pre-matching 拦截与 48 条通用广告联盟规则），替代原版前置模块使用。 |
| `TencentSportsAdBlock.plugin` | Loon 插件文件（测试）。 |
| `TencentSportsAdBlock.conf` | 圈x适配测试文件 |
| `去广告原理代码参考` | 腾讯体育首页信息流、浏览页、赛事横幅等广告接口与字段处理参考，保留给其他平台去广告爱好者按需取用、改写和二次开发。 |
| `index.html` | GitHub Pages 一键安装页面，提供两个基础模块和本项目 Surge 模块的快捷导入入口。 |


## 六、相关调试

如果广告仍然出现，可以按下面顺序排查：

1. 在 Surge 最近请求中确认相关请求是否命中本模块脚本。
2. 确认请求详情里 HTTPS 解密正常，不是 CONNECT、QUIC 或未解密状态。
3. 确认模块是最新版本，并重新加载一次模块。。
4. 如果广告内容已经被清掉但仍有旧广告位，优先考虑 App 缓存，卸载重装后再测试。
5. 如果最近请求里出现新的广告接口，需要重新抓包补规则。

本项目只针对腾讯体育 App 内广告与运营组件做个人环境下的规则整理。腾讯体育接口可能随版本变化而调整，如果规则失效，需要根据新的 Surge 最近请求和抓包结果继续补充。


