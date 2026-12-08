# 考研刷题

纯原生 HTML/CSS/JavaScript 题库，无 React、Vue、npm 或构建步骤。直接双击 `index.html` 即可使用，也可上传到 GitHub Pages。

## 题库概况

- `选择填空判断速刷`：825 题（选择 353、填空 229、判断 243）
- `名词解释论述速记`：200 题
- `重点`：244 题，按 6 类刷题（名词解释 45、单选 60、填空 55、判断 40、简答 32、论述 12）
- `工艺学重点速记`：164 条
- 来源：`生化习题 1.pdf`、`338生化高频题背诵版_20261208113609.pdf`、`考研工艺学重点整理与真题分析_20261208025646(1).pdf`
- 附件原文未附参考答案的个别题目，会在页面答案区明确显示“附件原文未附参考答案”，不补造答案。

## 文件结构

```text
index.html
css/style.css
js/app.js
data/speed.js
data/recite.js
data/keypoints.js
data/technology.js
assets/bg.jpg
README.md
```

## 替换或追加题库

所有题库都通过普通全局变量加载，不使用 `fetch`，因此本地双击和 GitHub Pages 都能工作。编辑后刷新页面即可。

### 1. 速刷题 `data/speed.js`

保留 `window.SPEED_BANK = [...]`。可追加以下三种对象。

选择题：

```js
{
  id: "custom-choice-001",
  type: "choice",
  category: "自定义章节 · 选择题",
  question: "题干文字",
  options: [
    { key: "A", text: "选项一" },
    { key: "B", text: "选项二" },
    { key: "C", text: "选项三" },
    { key: "D", text: "选项四" }
  ],
  answer: "A",
  answerText: "选项一",
  explanation: "解析文字",
  source: "自定义题库"
}
```

填空题：

```js
{
  id: "custom-fill-001",
  type: "fill",
  category: "自定义章节 · 填空题",
  question: "题干中的 ______ 应填写什么？",
  options: [],
  answer: "完整参考答案",
  answerText: "完整参考答案",
  explanation: "解析文字",
  source: "自定义题库"
}
```

判断题：

```js
{
  id: "custom-judge-001",
  type: "judge",
  category: "自定义章节 · 判断题",
  question: "判断下列说法是否正确。",
  options: [
    { key: "A", text: "正确（√）" },
    { key: "B", text: "错误（×）" }
  ],
  answer: "A",
  answerText: "正确",
  explanation: "解析文字",
  source: "自定义题库"
}
```

### 2. 速记题 `data/recite.js`

保留 `window.RECITE_BANK = [...]`，追加对象：

```js
{
  id: "custom-recite-001",
  type: "名词解释",
  category: "自定义章节 · 名词解释",
  title: "题目文字",
  answer: "答案文字，可包含换行",
  meta: "年份或来源标记，可留空",
  source: "自定义题库"
}
```

`type` 可写 `名词解释`、`简答` 或 `论述`。

### 3. 重点 `data/keypoints.js`

当前该文件完整汇总了 `338生化高频题背诵版` 的 244 道题。页面会按 6 类进入刷题，不再展开完整目录。保留 `window.KEYPOINTS_BANK = [...]`，可继续追加对象：

```js
{
  id: "custom-keypoint-001",
  category: "自定义分类",
  title: "重点标题",
  content: "重点内容，可包含换行"
}
```

### 4. 工艺学重点 `data/technology.js`

保留 `window.TECH_BANK = [...]`，追加对象：

```js
{
  id: "custom-tech-001",
  category: "章节名称",
  title: "工艺学重点标题",
  content: "重点内容，可包含换行"
}
```

页面目录会按 `category` 自动分组，点击标题进入内容页。

### 5. 替换背景图

用新图片覆盖 `assets/bg.jpg` 即可。建议使用竖图或可裁切的浅色图片，页面会以 `cover` 方式铺满背景。

追加数据时注意：

- 每个 `id` 保持唯一。
- 文本中的英文双引号要写成 `\"`，换行可写成 `\n`。
- 修改后先双击 `index.html`，检查首页数量和对应分类是否正常。

## 本地检查

1. 双击项目根目录的 `index.html`。
2. 依次进入四个入口，检查返回首页、上一题/下一题、显示答案、搜索是否正常。
3. 若浏览器缓存了旧数据，按 `Ctrl + F5` 强制刷新。

## 上传到 GitHub Pages

以下步骤可直接交给代理商或代操作人员。

1. 在 GitHub 新建一个公开仓库，例如 `exam-quiz`。
2. 解压 `刷题软件_GitHubPages.zip`。
3. 把解压后文件夹里的 `index.html`、`css`、`js`、`data`、`assets`、`README.md` 全部上传到仓库根目录。
4. 注意：`index.html` 必须位于仓库根目录，不要多套一层文件夹。
5. 打开仓库的 `Settings`。
6. 左侧进入 `Pages`。
7. 在 `Build and deployment` 中选择 `Deploy from a branch`。
8. Branch 选择 `main`，目录选择 `/ (root)`，点击 `Save`。
9. 等待 1-3 分钟，页面顶部会显示访问地址，通常为：

```text
https://GitHub用户名.github.io/仓库名/
```

10. 打开该地址，按“本地检查”步骤逐项验收。

后续更新题库时，只需在 GitHub 网页中替换对应的 `data/*.js` 文件并提交；GitHub Pages 会自动重新发布。
