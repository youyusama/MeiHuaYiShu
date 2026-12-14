'use strict';

const 历法 = (() => {
    const 时辰名称 = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
    const 天干 = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
    const 地支 = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
    const 农历月份名称 = ["正", "二", "三", "四", "五", "六", "七", "八", "九", "十", "冬", "腊"];
    const 农历数字 = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
    const 中文数字 = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
    const 农历基准时间 = new Date(1900, 0, 31, 12);
    const 农历数据 = [
        0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
        0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
        0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
        0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
        0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
        0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5d0, 0x14573, 0x052d0, 0x0a9a8, 0x0e950, 0x06aa0,
        0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
        0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b5a0, 0x195a6,
        0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
        0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x05ac0, 0x0ab60, 0x096d5, 0x092e0,
        0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
        0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
        0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
        0x05aa0, 0x076a3, 0x096d0, 0x04bd7, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
        0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0
    ];
    let 农历格式化器 = null;
    let 农历Intl可用 = null;

    function 补零(数字) {
        return String(数字).padStart(2, "0");
    }

    function 获取时辰序号(时间) {
        return Math.floor((时间.getHours() + 1) / 2) % 12;
    }

    function 获取时辰(时间) {
        return 时辰名称[获取时辰序号(时间)] + "时";
    }

    function 获取时分秒(时间) {
        return [时间.getHours(), 时间.getMinutes(), 时间.getSeconds()].map(补零).join(":");
    }

    function 获取公历文本(时间) {
        const 星期 = ["日", "一", "二", "三", "四", "五", "六"];
        return `${时间.getFullYear()}-${补零(时间.getMonth() + 1)}-${补零(时间.getDate())} ${获取时分秒(时间)} 星期${星期[时间.getDay()]}`;
    }

    function 支持Intl农历() {
        if (农历Intl可用 !== null) {
            return 农历Intl可用;
        }

        try {
            if (!农历格式化器) {
                农历格式化器 = new Intl.DateTimeFormat("zh-Hans-CN-u-ca-chinese", {
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                });
            }
            农历格式化器.format(new Date());
            农历Intl可用 = true;
        } catch (error) {
            农历格式化器 = null;
            农历Intl可用 = false;
        }

        return 农历Intl可用;
    }

    function 闰月(年份) {
        return 农历数据[年份 - 1900] & 0xf;
    }

    function 闰月天数(年份) {
        if (闰月(年份)) {
            return (农历数据[年份 - 1900] & 0x10000) ? 30 : 29;
        }
        return 0;
    }

    function 月天数(年份, 月份) {
        return (农历数据[年份 - 1900] & (0x10000 >> 月份)) ? 30 : 29;
    }

    function 农历年天数(年份) {
        let 总天数 = 348;
        for (let 标记 = 0x8000; 标记 > 0x8; 标记 >>= 1) {
            if (农历数据[年份 - 1900] & 标记) {
                总天数 += 1;
            }
        }
        return 总天数 + 闰月天数(年份);
    }

    function 转农历(时间) {
        const 当前日期 = new Date(时间.getFullYear(), 时间.getMonth(), 时间.getDate(), 12);
        let 偏移天数 = Math.floor((当前日期 - 农历基准时间) / 86400000);

        if (偏移天数 < 0) {
            return null;
        }

        let 年份 = 1900;
        let 当年天数 = 0;
        while (年份 < 2050 && 偏移天数 > 0) {
            当年天数 = 农历年天数(年份);
            if (偏移天数 < 当年天数) {
                break;
            }
            偏移天数 -= 当年天数;
            年份 += 1;
        }

        if (年份 >= 2050) {
            return null;
        }

        let 闰月月份 = 闰月(年份);
        let 是否闰月 = false;
        let 月份 = 1;
        let 当月天数 = 0;

        while (月份 < 13 && 偏移天数 > 0) {
            if (闰月月份 > 0 && 月份 === (闰月月份 + 1) && !是否闰月) {
                月份 -= 1;
                是否闰月 = true;
                当月天数 = 闰月天数(年份);
            } else {
                当月天数 = 月天数(年份, 月份);
            }

            偏移天数 -= 当月天数;

            if (是否闰月 && 月份 === (闰月月份 + 1)) {
                是否闰月 = false;
            }
            月份 += 1;
        }

        if (偏移天数 === 0 && 闰月月份 > 0 && 月份 === 闰月月份 + 1) {
            if (是否闰月) {
                是否闰月 = false;
            } else {
                是否闰月 = true;
                月份 -= 1;
            }
        }

        if (偏移天数 < 0) {
            偏移天数 += 当月天数;
            月份 -= 1;
        }

        return {
            年份,
            月份,
            日期: 偏移天数 + 1,
            是否闰月
        };
    }

    function 获取干支年(年份) {
        return 天干[(年份 - 4) % 10] + 地支[(年份 - 4) % 12];
    }

    function 获取年支序号(年份) {
        return ((年份 - 4) % 12) + 1;
    }

    function 获取农历日名(日) {
        if (日 === 10) return "初十";
        if (日 === 20) return "二十";
        if (日 === 30) return "三十";

        const 前缀 = ["初", "十", "廿"];
        return 前缀[Math.floor((日 - 1) / 10)] + 农历数字[(日 - 1) % 10];
    }

    function 获取中文年份(年份) {
        return String(年份).split("").map((数字) => 中文数字[parseInt(数字, 10)]).join("");
    }

    function 规范农历Intl文本(文本) {
        let 结果 = 文本;

        结果 = 结果.replace(/(\d{4})年/g, (匹配, 年份) => `${获取中文年份(年份)}年`);
        结果 = 结果.replace(/闰(\d{1,2})月/g, (匹配, 月份) => `闰${农历月份名称[parseInt(月份, 10) - 1]}月`);
        结果 = 结果.replace(/(\d{1,2})月/g, (匹配, 月份) => `${农历月份名称[parseInt(月份, 10) - 1]}月`);
        结果 = 结果.replace(/(\d{1,2})(?=日|号)/g, (匹配, 日期) => 获取农历日名(parseInt(日期, 10)));
        结果 = 结果.replace(/(\d{1,2})(?=\s*$)/g, (匹配, 日期) => 获取农历日名(parseInt(日期, 10)));

        return 结果;
    }

    function 获取农历文本Intl(时间) {
        return `${规范农历Intl文本(农历格式化器.format(时间))} ${获取时辰(时间)}`;
    }

    function 获取农历文本本地(时间) {
        const 农历日期 = 转农历(时间);
        if (!农历日期) {
            return "当前日期超出本地农历支持范围";
        }

        return `${获取农历日期文本(农历日期)} ${获取时辰(时间)}`;
    }

    function 获取农历文本(时间) {
        if (支持Intl农历()) {
            return 获取农历文本Intl(时间);
        }
        return 获取农历文本本地(时间);
    }

    function 获取农历日期文本(农历日期) {
        return `${获取干支年(农历日期.年份)}年${农历日期.是否闰月 ? "闰" : ""}${农历月份名称[农历日期.月份 - 1]}月${获取农历日名(农历日期.日期)}`;
    }

    return {
        转农历, 获取年支序号, 获取时辰序号, 获取时辰, 获取时分秒,
        获取公历文本, 获取农历文本, 获取农历日期文本
    };
})();
