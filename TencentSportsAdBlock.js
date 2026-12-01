const url = $request.url;
let body = $response.body;

function parseArgs(raw) {
  const out = {
    vip_tab: "0",
    rec_service: "0"
  };

  if (typeof raw !== "string" || !raw.trim()) return out;

  for (const part of raw.split("&")) {
    const eqIndex = part.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = decodeURIComponent(part.slice(0, eqIndex).trim());
    const val = decodeURIComponent(part.slice(eqIndex + 1).trim());
    out[key] = val;
  }

  return out;
}

function resolveVipTabMode(val) {
  const v = String(val ?? "0").trim().toLowerCase();
  if (
    v === "1" ||
    v === "icon" ||
    v === "clean" ||
    v.includes("简洁") ||
    v.includes("锁死") ||
    v.includes("图标")
  ) {
    return "clean_icon";
  }
  if (v === "2" || v === "keep" || v === "原样保留") {
    return "keep";
  }
  return "remove";
}

function resolveRecServiceMode(val) {
  const v = String(val ?? "0").trim().toLowerCase();
  if (
    v === "1" ||
    v === "no_mall" ||
    v.includes("商城")
  ) {
    return "no_mall";
  }
  if (
    v === "2" ||
    v === "remove_all" ||
    v === "remove" ||
    v.includes("全部去除") ||
    v.includes("全去")
  ) {
    return "remove_all";
  }
  return "keep";
}

const ARGS = parseArgs(typeof $argument !== "undefined" ? $argument : "");
const VIP_TAB_MODE = resolveVipTabMode(ARGS.vip_tab);
const REC_SERVICE_MODE = resolveRecServiceMode(ARGS.rec_service);

function isFeedAd(item) {
  if (!item || typeof item !== "object") return false;

  const report =
    typeof item.report === "string"
      ? item.report
      : JSON.stringify(item.report || {});

  const infoReport =
    typeof item.info?.report === "string"
      ? item.info.report
      : JSON.stringify(item.info?.report || {});

  const jumpUrl =
    item.info?.jumpData?.param?.url ||
    item.info?.jumpData?.param?.iosUrl ||
    "";

  return (
    item.id === "ad" ||
    item.type === 613 ||
    item.reason === "强插" ||
    /"rec_type":"613"/.test(report) ||
    /"is_force_insert":"1"/.test(report) ||
    /"module":"internalbanner"/.test(report) ||
    /"sub_ei":"banner"/.test(report) ||
    /ad\.sports|gdt|advert|internalbanner/i.test(report) ||
    /ad\.sports|gdt|advert|internalbanner/i.test(infoReport) ||
    /waimai\.meituan\.com|gdt\.qq\.com/i.test(jumpUrl)
  );
}

function isHomeVipPromotion(item) {
  const vipPromotion = item?.info?.vipPromotion;

  const ptag =
    vipPromotion?.adReport?.ptag ||
    vipPromotion?.taskReport?.ptag ||
    vipPromotion?.buttonJumpData?.param?.url ||
    vipPromotion?.jumpData?.param?.url ||
    "";

  return (
    item?.id === "type1149" ||
    /ad\.sports\.homepage\.banner/i.test(ptag) ||
    (
      vipPromotion?.title === "新用户首开特惠" &&
      vipPromotion?.button === "立即开通"
    )
  );
}

function clearListAdInfos(items) {
  if (!Array.isArray(items)) return 0;
  let cleared = 0;

  for (const item of items) {
    if (item && Array.isArray(item.adInfos) && item.adInfos.length > 0) {
      item.adInfos = [];
      cleared += 1;
    }

    const subList = item?.info?.list;
    if (Array.isArray(subList)) {
      for (const sub of subList) {
        if (sub && typeof sub.coinBenefitTag === "string" && sub.coinBenefitTag !== "") {
          sub.coinBenefitTag = "";
          cleared += 1;
        }
      }
    }
  }

  return cleared;
}

function removeVipPopup(html) {
  const marker = '"moduleType":"module_popup_page"';
  const markerIndex = html.indexOf(marker);

  if (markerIndex === -1) {
    console.log("TencentSportsAdBlock: VIP popup not found.");
    return html;
  }

  function findMatchingBrace(text, start) {
    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let i = start; i < text.length; i++) {
      const ch = text[i];

      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (ch === "\\") {
          escaped = true;
        } else if (ch === '"') {
          inString = false;
        }
        continue;
      }

      if (ch === '"') {
        inString = true;
      } else if (ch === "{") {
        depth += 1;
      } else if (ch === "}") {
        depth -= 1;
        if (depth === 0) return i;
      }
    }

    return -1;
  }

  const stack = [];
  let inString = false;
  let escaped = false;

  for (let i = 0; i <= markerIndex; i++) {
    const ch = html[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      stack.push(i);
    } else if (ch === "}") {
      stack.pop();
    }
  }

  for (let i = stack.length - 1; i >= 0; i--) {
    const start = stack[i];
    const end = findMatchingBrace(html, start);

    if (end === -1) continue;

    const moduleText = html.slice(start, end + 1);

    if (
      moduleText.includes(marker) &&
      moduleText.includes('"moduleId"') &&
      moduleText.includes('"itemDataLists"')
    ) {
      let removeStart = start;
      let removeEnd = end;

      let left = start - 1;
      while (left >= 0 && /\s/.test(html[left])) left -= 1;

      if (html[left] === ",") {
        removeStart = left;
      } else {
        let right = end + 1;
        while (right < html.length && /\s/.test(html[right])) right += 1;

        if (html[right] === ",") {
          removeEnd = right;
        }
      }

      console.log("TencentSportsAdBlock: VIP popup removed.");
      return html.slice(0, removeStart) + html.slice(removeEnd + 1);
    }
  }

  console.log("TencentSportsAdBlock: VIP popup range not found.");
  return html;
}

try {
  if (/^https?:\/\/film\.video\.qq\.com\/x\/sports-vip-channel\//.test(url)) {
    $done({
      body: removeVipPopup(body)
    });
  } else {
    const obj = JSON.parse(body);
    const data = obj?.data;
    let removed = 0;

    /*
     * 1. 启动配置 init/config：控制底部菜单栏正中间「会员」Tab
     *    - remove (0): isAble = "0"，彻底移除底部会员栏（底栏精简为 4 栏）
     *    - clean_icon (1): 保留底部会员栏，锁死 iconUrl / darkIconUrl / title 为空以使用默认简洁线条图标
     */
    if (/^https?:\/\/app\.sports\.qq\.com\/init\/config(?:\?|$)/.test(url)) {
      if (data?.middleIcon && typeof data.middleIcon === "object") {
        if (VIP_TAB_MODE === "remove") {
          if (String(data.middleIcon.isAble) !== "0") {
            data.middleIcon.isAble = "0";
            removed += 1;
          }
          data.middleIcon.iconUrl = "";
          data.middleIcon.darkIconUrl = "";
          data.middleIcon.title = "";
        } else if (VIP_TAB_MODE === "clean_icon") {
          if (
            data.middleIcon.iconUrl ||
            data.middleIcon.darkIconUrl ||
            data.middleIcon.title
          ) {
            removed += 1;
          }
          data.middleIcon.iconUrl = "";
          data.middleIcon.darkIconUrl = "";
          data.middleIcon.title = "";
        }
      }
    }

    /*
     * 2. 首页顶栏配置 feeds/home：
     *    - 移除右上角金币入口 coinIcon（及同位置游戏入口兜底 gameIcon）
     *    - 清空顶部搜索框滚动热搜词 hotWords
     */
    else if (/^https?:\/\/app\.sports\.qq\.com\/feeds\/home(?:\?|$)/.test(url)) {
      if (data && typeof data === "object") {
        if (Object.prototype.hasOwnProperty.call(data, "coinIcon")) {
          delete data.coinIcon;
          removed += 1;
        }

        if (Object.prototype.hasOwnProperty.call(data, "gameIcon")) {
          delete data.gameIcon;
          removed += 1;
        }

        if (Array.isArray(data.hotWords) && data.hotWords.length > 0) {
          data.hotWords = [];
          removed += 1;
        }
      }
    }

    /*
     * 3. 个人中心 user/homePageV2：
     *    - 固定移除：我的金币 (816/coinV2)、游戏中心 (810/gameBox)、中部轮播广告 (804/adBannerEntrance)
     *    - 固定保留：彩经中心 (808/lottery) 及四宫格常用功能
     *    - 可选控制：推荐服务 (817/recommendV2) -> 0=保留 / 1=去除体育商城 / 2=全部去除
     */
    else if (/^https?:\/\/app\.sports\.qq\.com\/user\/homePageV2(?:\?|$)/.test(url)) {
      if (data && Array.isArray(data.moduleList)) {
        const nextModules = [];

        for (const mod of data.moduleList) {
          const modType = Number(mod?.moduleType);
          const enName = String(mod?.enName || "");

          const isAlwaysDrop =
            modType === 816 ||
            enName === "coinV2" ||
            modType === 810 ||
            enName === "gameBox" ||
            modType === 804 ||
            enName === "adBannerEntrance";

          if (isAlwaysDrop) {
            removed += 1;
            continue;
          }

          const isRecommendService =
            modType === 817 || enName === "recommendV2";

          if (isRecommendService) {
            if (REC_SERVICE_MODE === "remove_all") {
              removed += 1;
              continue;
            }

            if (
              REC_SERVICE_MODE === "no_mall" &&
              Array.isArray(mod?.info?.list)
            ) {
              const beforeLen = mod.info.list.length;
              mod.info.list = mod.info.list.filter(
                (item) =>
                  item?.type !== "sportsMall" && item?.name !== "体育商城"
              );
              removed += beforeLen - mod.info.list.length;

              if (mod.info.list.length === 0) {
                continue;
              }
            }
          }

          nextModules.push(mod);
        }

        data.moduleList = nextModules;
      }

      if (data?.popWindow && Object.keys(data.popWindow).length > 0) {
        data.popWindow = {};
        removed += 1;
      }

      if (data?.user?.vipAd) {
        data.user.vipAd = null;
        removed += 1;
      }
    }

    /*
     * 4. 首页信息流、赛后统计与赛事横幅（保留原有全部去广告与热门赛程卡片）
     */
    else if (
      /^https?:\/\/app\.sports\.qq\.com\/(?:feeds\/list|m\/matchAfter\/stats|match\/adBanner)(?:\?|$)/.test(
        url
      )
    ) {
      if (Array.isArray(data?.list)) {
        data.list = data.list.filter((item) => {
          if (!isFeedAd(item)) return true;
          removed += 1;
          return false;
        });
        removed += clearListAdInfos(data.list);
      }

      if (data && Object.prototype.hasOwnProperty.call(data, "adList")) {
        data.adList = "";
      }

      /*
       * 首页置顶会员推广：
       * type1149 / 新用户首开特惠 / 立即开通
       *
       * 保留 hot_my_schedule、type1142 等正常赛事和快讯模块。
       */
      if (Array.isArray(data?.topItem)) {
        const beforeCount = data.topItem.length;

        data.topItem = data.topItem.filter(
          (item) => !isHomeVipPromotion(item)
        );

        removed += beforeCount - data.topItem.length;
        removed += clearListAdInfos(data.topItem);
      }

      if (Array.isArray(data?.stats)) {
        data.stats = data.stats.filter((item) => {
          const isMatchAd =
            item &&
            (
              item.text === "广告" ||
              String(item.type) === "41" ||
              typeof item.ad?.adListPB === "string" ||
              item.ad?.adListPB
            );

          if (!isMatchAd) return true;

          removed += 1;
          return false;
        });
      }

      if (data && Object.prototype.hasOwnProperty.call(data, "iconAd")) {
        data.iconAd = {};
      }

      if (data && Object.prototype.hasOwnProperty.call(data, "topWidget")) {
        data.topWidget = {};
      }
    } else if (
      /^https?:\/\/shequ\.sports\.qq\.com\/topic\/detail(?:\?|$)/.test(url)
    ) {
      if (typeof data?.adListPB === "string" && data.adListPB.length > 0) {
        data.adListPB = "";
        removed += 1;
      }

      if (Array.isArray(data?.adList) && data.adList.length > 0) {
        data.adList = [];
        removed += 1;
      }

      if (Array.isArray(data?.adInfos) && data.adInfos.length > 0) {
        data.adInfos = [];
        removed += 1;
      }
    }

    console.log(
      `TencentSportsAdBlock [vip_tab=${VIP_TAB_MODE}, rec_service=${REC_SERVICE_MODE}]: updated ${removed} item(s).`
    );

    $done({
      body: JSON.stringify(obj)
    });
  }
} catch (error) {
  console.log(`TencentSportsAdBlock error: ${error}`);
  $done({});
}
