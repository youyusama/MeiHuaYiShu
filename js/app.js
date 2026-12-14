'use strict';

(() => {
    const { 转农历, 获取时辰, 获取时分秒, 获取公历文本, 获取农历文本, 获取农历日期文本 } = 历法;
    const {
        八卦表, 起卦方式, 动爻名称, 时间起卦, 随机起卦,
        有效卦例, 排盘, 卦名五行, 生克关系
    } = 梅花易数;

    const 五行颜色类 = { 金: "wx-metal", 木: "wx-wood", 水: "wx-water", 火: "wx-fire", 土: "wx-earth" };
    const 卦例存储键 = "meihua_saved_cases";
    const 最大卦例数 = 100;
    const 卦例每页数 = 5;
    let 农历更新标记 = null;
    let 当前卦例快照 = null;
    let 当前卦例页码 = 1;

    function 元素(选择器) {
        return document.querySelector(选择器);
    }

    function 添加(父元素, 标签, 类名, 文本) {
        const 节点 = document.createElement(标签);
        if (类名) 节点.className = 类名;
        if (文本 != null) 节点.textContent = 文本;
        父元素.append(节点);
        return 节点;
    }

    function 更新时间显示() {
        const 时间 = new Date();
        元素("#clock-time").textContent = 获取时分秒(时间);
        const 标记 = 时间.toDateString() + 获取时辰(时间);
        if (标记 === 农历更新标记) return;
        农历更新标记 = 标记;

        元素("#solar-time").textContent = 时间.getFullYear() + "年" + (时间.getMonth() + 1) + "月" + 时间.getDate() + "日";
        const 农历日期 = 转农历(时间);
        元素("#lunar-time").textContent = 农历日期 ? 获取农历日期文本(农历日期) : 获取农历文本(时间).split(" ")[0];
        元素("#hour-name").textContent = 获取时辰(时间);
    }

    function 获取起卦模式() {
        return 元素('input[name="divination-mode"]:checked').value;
    }

    function 更新起卦输入状态() {
        const 模式 = 获取起卦模式();
        元素(".choices").hidden = 模式 !== "manual";
        元素("#mode-hint").textContent = {
            time: "按当前农历年月日和时辰起卦",
            manual: "选好上卦、下卦和动爻后，点击起卦",
            random: "随机取上卦、下卦和动爻"
        }[模式];
    }

    function 更新事件辅助显示() {
        const 事件选择 = 元素("#thing-type");
        for (const 项目 of 元素(".thing-type-explain-item").children) {
            项目.hidden = 项目.id !== "thing-" + 事件选择.value;
        }
        元素("#event-label").textContent = 事件选择.value === "0" ? "事件辅助" : 事件选择.selectedOptions[0].text + "占";
    }

    function 起卦() {
        const 时间 = new Date();
        const mode = 获取起卦模式();
        let 卦;
        if (mode === "time") 卦 = 时间起卦(时间);
        else if (mode === "random") 卦 = 随机起卦();
        else 卦 = { mainUp: 元素("#main_up").value, mainDown: 元素("#main_down").value, change: 元素("#change").value };
        if (!卦) {
            window.alert("当前日期超出时间起卦支持范围");
            return;
        }
        显示卦例({ ...卦, mode, solarText: 获取公历文本(时间), lunarText: 获取农历文本(时间) });
    }

    function 绘制卦爻(父元素, 编码, 动爻) {
        const 爻 = 添加(父元素, "div", "lines");
        爻.setAttribute("aria-hidden", "true");
        [...编码].forEach((值, 行) => {
            const 线 = 添加(爻, "b", 值 === "0" ? "yin" : "yang");
            if (行 === 动爻) 线.classList.add("moving");
        });
    }

    function 绘制卦象({ 主, 互, 变, 动爻, 体, 用 }) {
        const 图表 = 元素(".triad");
        图表.replaceChildren();
        const 类象 = new Set();
        [主, 互, 变].forEach(({ 编码, 卦名, 上, 下 }, 序号) => {
            const 列 = 添加(图表, "div", "gua");
            添加(列, "div", "gua-kind", ["主卦", "互卦", "变卦"][序号]);
            const 图 = 添加(列, "div", "figure");
            绘制卦爻(图, 编码, 序号 === 0 ? 动爻 : null);
            const 标注 = 添加(图, "div", "components");
            for (const 卦 of [上, 下]) {
                类象.add(卦.编码);
                添加(标注, "span", 五行颜色类[卦.五行], 卦名五行(卦));
            }
            图.setAttribute("role", "img");
            图.setAttribute("aria-label", "上卦" + 卦名五行(上) + "，下卦" + 卦名五行(下));
            添加(列, "div", "gua-name", 卦名).id = ["main_name", "mutual_name", "changed_name"][序号];
        });
        for (const 类别 of 元素("#万物类占").children) {
            类别.open = false;
            类别.hidden = !类象.has(类别.id.slice(1));
        }

        const 行 = 元素(".relation");
        行.replaceChildren();
        for (const [标签, 卦] of [["体", 体], ["用", 用]]) {
            const 项 = 添加(行, "span");
            添加(项, "em", "", 标签);
            项.append(卦名五行(卦));
        }
        添加(行, "span", "", 动爻名称[动爻] + "动");
        添加(行, "span", "", 生克关系(体, 用));
    }

    function 显示起卦说明(卦例) {
        const 说明框 = 元素("#divination-detail");
        说明框.replaceChildren();
        const 时间 = 卦例.solarText || 卦例.lunarText || "未记录起卦时间";
        添加(说明框, "p", "stamp", 起卦方式[卦例.mode] + " · " + 时间);
        // 兼容旧卦例的 detailHtml，仅显示原文段落。
        const 模板 = document.createElement("template");
        模板.innerHTML = 卦例.detailHtml || "";
        for (const 段落 of 模板.content.querySelectorAll("p")) {
            const 原文 = 段落.textContent.trim();
            if (原文 !== 起卦方式[卦例.mode]) 添加(说明框, "p", "", 原文);
        }
        if (说明框.childElementCount === 1) 添加(说明框, "p", "", 卦例.summary);
    }

    // 所有风格和操作都使用已排出的卦象。只有再次起卦、读取卦例或打开链接时才更换快照。
    function 显示卦例(卦例) {
        const 卦盘 = 排盘(卦例);
        if (!卦盘) return;
        const { mainUp, mainDown } = 卦例;
        const change = String(卦盘.动爻);
        const mode = Object.hasOwn(起卦方式, 卦例.mode) ? 卦例.mode : "manual";
        const changeLabel = 动爻名称[change];
        const 摘要 = 卦 => 卦.符号 + " " + 卦.卦名;
        当前卦例快照 = {
            mode, mainUp, mainDown, change, changeLabel,
            mainHexagramName: 卦盘.主.卦名,
            mutualHexagramName: 卦盘.互.卦名,
            changedHexagramName: 卦盘.变.卦名,
            // 分享链接和部分旧卦例没有时间，不能用打开页面的时间代替起卦时间。
            solarText: 卦例.solarText || "",
            lunarText: 卦例.lunarText || "",
            detailHtml: 卦例.detailHtml || "",
            summary: [摘要(卦盘.主.上), 摘要(卦盘.主.下), changeLabel].join(" / ")
        };
        元素("#mode-" + (mode === "link" ? "manual" : mode)).checked = true;
        元素("#main_up").value = mainUp;
        元素("#main_down").value = mainDown;
        元素("#change").value = change;
        更新起卦输入状态();
        绘制卦象(卦盘);
        显示起卦说明(当前卦例快照);
        元素("#cast-info").textContent = 起卦方式[mode];
        元素("#before-cast").hidden = true;
        元素("#result").hidden = false;
        元素('[data-open="process-dialog"]').disabled = false;
        元素('[data-open="guide-dialog"]').disabled = false;
        清除反馈(元素("#copy-prompt"));
        清除反馈(元素("#save-case"));

        // 分享链接只含上下卦和动爻，兼容旧版 c=0（上爻）链接。
        const 参数 = new URLSearchParams({ t: mainUp, b: mainDown, c: change });
        if (location.protocol !== "file:") history.replaceState(null, "", "?" + 参数);
    }

    function 更新所问之事() {
        const 事件 = 元素("#thing-type");
        当前卦例快照.eventType = 事件.value;
        当前卦例快照.eventLabel = 事件.selectedOptions[0].text;
        当前卦例快照.askedThing = 元素("#asked-thing").value.trim();
    }

    const 反馈计时器 = new Map();
    function 清除反馈(按钮) {
        clearTimeout(反馈计时器.get(按钮));
        按钮.classList.remove("success");
        按钮.querySelector("span").textContent = 按钮.id === "save-case" ? "保存卦例" : "复制提示词";
    }

    function 成功反馈(按钮, 文本) {
        clearTimeout(反馈计时器.get(按钮));
        按钮.classList.add("success");
        按钮.querySelector("span").textContent = 文本;
        反馈计时器.set(按钮, setTimeout(() => 清除反馈(按钮), 1600));
    }

    async function copyAnalysisPrompt() {
        if (!当前卦例快照) return;
        更新所问之事();
        const 提示词 = 生成分析提示词(当前卦例快照);
        const 按钮 = 元素("#copy-prompt");
        try {
            await navigator.clipboard.writeText(提示词);
            成功反馈(按钮, "已复制");
        } catch {
            // 普通 HTTP、浏览器拒绝剪贴板权限等情况下，允许直接选取和手动复制。
            const 弹窗 = 元素("#prompt-dialog");
            const 文本框 = 弹窗.querySelector("textarea");
            文本框.value = 提示词;
            弹窗.showModal();
            文本框.select();
            try {
                if (document.execCommand("copy")) {
                    弹窗.close();
                    成功反馈(按钮, "已复制");
                }
            } catch {
                // 保留已选中的完整文本。
            }
        }
    }

    function 获取已保存卦例() {
        try {
            const 原始数据 = window.localStorage.getItem(卦例存储键);
            if (!原始数据) {
                return [];
            }
            const 卦例列表 = JSON.parse(原始数据);
            return Array.isArray(卦例列表) ? 卦例列表.filter(有效卦例) : [];
        } catch (error) {
            return [];
        }
    }

    function 写入已保存卦例(卦例列表) {
        try {
            window.localStorage.setItem(卦例存储键, JSON.stringify(卦例列表.slice(0, 最大卦例数)));
            return true;
        } catch (error) {
            return false;
        }
    }

    function saveCurrentCase() {
        if (!当前卦例快照) return;
        更新所问之事();
        const 列表 = 获取已保存卦例();
        列表.unshift({
            ...当前卦例快照,
            id: Date.now() + "-" + Math.random().toString(16).slice(2, 8),
            createdAt: new Date().toISOString()
        });
        if (!写入已保存卦例(列表)) {
            window.alert("当前浏览器无法写入本地卦例。");
            return;
        }
        当前卦例页码 = 1;
        renderSavedCases();
        成功反馈(元素("#save-case"), "已保存");
    }

    function loadSavedCase(id) {
        const 卦例 = 获取已保存卦例().find(项 => 项.id === id);
        if (!有效卦例(卦例)) return;
        const 事件 = 元素("#thing-type");
        事件.value = 卦例.eventType || "0";
        if (事件.selectedIndex < 0) 事件.value = "0";
        元素("#asked-thing").value = 卦例.askedThing || "";
        更新事件辅助显示();
        显示卦例(卦例);
        元素("#history-dialog").close();
    }

    function deleteSavedCase(id) {
        const 列表 = 获取已保存卦例().filter(项 => 项.id !== id);
        if (!写入已保存卦例(列表)) {
            window.alert("当前浏览器无法删除本地卦例。");
            return;
        }
        renderSavedCases();
    }

    function renderSavedCases() {
        const 容器 = 元素("#saved-cases-list");
        容器.replaceChildren();
        const 列表 = 获取已保存卦例();
        const 总页数 = Math.ceil(列表.length / 卦例每页数);
        当前卦例页码 = Math.max(1, Math.min(当前卦例页码, 总页数));
        if (!列表.length) {
            添加(容器, "p", "empty", "暂无已保存的卦例。");
            return;
        }
        const 起点 = (当前卦例页码 - 1) * 卦例每页数;
        for (const 卦例 of 列表.slice(起点, 起点 + 卦例每页数)) {
            const 行 = 添加(容器, "div", "saved-case-item");
            const 描述 = 添加(行, "div", "saved-case-text");
            const 标题 = [卦例.mainHexagramName, 卦例.askedThing].filter(Boolean).join(" · ");
            添加(描述, "strong", "", 标题 || 卦例.summary);
            const 事件 = 卦例.eventLabel === "无" ? "" : 卦例.eventLabel;
            添加(描述, "p", "", [起卦方式[卦例.mode], 卦例.summary, 事件].filter(Boolean).join(" · "));
            const 保存时间 = new Date(卦例.createdAt).toLocaleString("zh-CN", { hour12: false });
            const 起卦时间 = 卦例.solarText ? "起卦于 " + 卦例.solarText + " · " : "";
            添加(描述, "small", "", 起卦时间 + "保存于 " + 保存时间);
            const 操作 = 添加(行, "div", "saved-case-actions");
            添加(操作, "button", "", "读取").onclick = () => loadSavedCase(卦例.id);
            添加(操作, "button", "remove", "删除").onclick = () => deleteSavedCase(卦例.id);
        }
        if (总页数 > 1) {
            const 分页 = 添加(容器, "div", "saved-cases-pagination");
            const 换页 = 偏移 => { 当前卦例页码 += 偏移; renderSavedCases(); };
            const 上页 = 添加(分页, "button", "", "上一页");
            上页.disabled = 当前卦例页码 === 1;
            上页.onclick = () => 换页(-1);
            添加(分页, "span", "", 当前卦例页码 + " / " + 总页数);
            const 下页 = 添加(分页, "button", "", "下一页");
            下页.disabled = 当前卦例页码 === 总页数;
            下页.onclick = () => 换页(1);
        }
    }

    function 初始化弹窗() {
        for (const 弹窗 of document.querySelectorAll("dialog")) {
            const 关闭 = 添加(弹窗.querySelector("header"), "button", "close");
            关闭.setAttribute("aria-label", "关闭");
            关闭.innerHTML = '<svg aria-hidden="true"><use href="#close"/></svg>';
            关闭.onclick = () => 弹窗.close();
        }
        for (const 按钮 of document.querySelectorAll("[data-open]")) {
            按钮.setAttribute("aria-haspopup", "dialog");
            按钮.onclick = () => {
                const 弹窗 = document.getElementById(按钮.dataset.open);
                if (弹窗.id === "history-dialog") renderSavedCases();
                弹窗.showModal();
                弹窗.scrollTop = 0;
            };
        }
    }

    function main() {
        const 风格 = 元素("#theme-select");
        风格.value = document.documentElement.className;
        风格.addEventListener("change", () => {
            document.documentElement.className = 风格.value;
            try { localStorage.setItem("meihua_theme", 风格.value); } catch { }
        });
        for (const 卦 of 八卦表) {
            for (const 选择 of document.querySelectorAll("#main_up, #main_down")) {
                选择.add(new Option(卦.符号 + " " + 卦.卦名, 卦.编码));
            }
            const 图 = 添加(元素(".trigrams"), "span");
            绘制卦爻(图, 卦.编码);
            图.append(卦.卦名);
        }
        动爻名称.forEach((名称, i) => 元素("#change").add(new Option(名称, i)));
        元素("#change").value = "5";
        元素(".pick").addEventListener("change", 更新起卦输入状态);
        元素("#thing-type").addEventListener("change", 更新事件辅助显示);
        元素("#cast").addEventListener("click", 起卦);
        元素("#save-case").addEventListener("click", saveCurrentCase);
        元素("#copy-prompt").addEventListener("click", copyAnalysisPrompt);
        更新起卦输入状态();
        更新事件辅助显示();
        初始化弹窗();
        更新时间显示();
        window.setInterval(更新时间显示, 1000);

        const 参数 = new URLSearchParams(location.search);
        const 卦例 = { mode: "link", mainUp: 参数.get("t"), mainDown: 参数.get("b"), change: 参数.get("c") };
        显示卦例(卦例);
    }

    main();
})();
