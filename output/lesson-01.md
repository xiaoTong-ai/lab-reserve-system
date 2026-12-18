# 第 1 课：运行项目，保存第一个版本

## 本课目标

能启动现有 Vue 原型，知道如何停止服务，理解一次 Git 提交保存的是什么，并亲手完成一个很小的文字修改。

原型是参考成果，不要求你今天读懂全部代码。之后逐个功能学习和替换。

## 四个必要概念

- 终端：用命令操作计算机的窗口；命令通常在当前目录中执行。
- Node.js：在电脑上运行 JavaScript 的环境，本项目的 Vite 开发工具需要它。
- npm：管理项目依赖并运行 package.json 中的脚本。`npm.cmd` 是 Windows 下的调用方式，可避免 PowerShell 对 npm.ps1 的脚本执行限制。
- Git：本地版本管理工具；提交是一个可回看的版本快照。GitHub 是远程托管服务，本地提交不会自动上传。

## 启动与停止

在 VS Code 中打开项目根目录，再新建 PowerShell 终端：

```powershell
cd frontend
npm.cmd run dev
```

打开终端实际显示的 Local 地址。默认通常是 http://localhost:5173/；如果端口被占用，地址可能改变。保持这个终端运行。

停止服务：回到运行服务的终端，按 Ctrl+C。

这里已经有 node_modules，因此本课不用重复安装依赖。在新电脑上通常要先执行 npm.cmd ci。

## 看懂目录

- frontend/src/App.vue：当前原型页面。
- frontend/src/main.js：创建并挂载 Vue 应用的入口。
- frontend/src/demo.js：模拟资源与预约数据。
- frontend/package.json：依赖声明和可运行命令。
- frontend/package-lock.json：锁定依赖版本，应提交到 Git。
- frontend/node_modules：安装后的依赖，不提交。
- frontend/dist：构建产物，不提交。
- output：计划、课程说明、导出的 Demo 等交付文件。

## 亲手做一个小修改

1. 打开 frontend/src/App.vue。
2. 搜索“找到你的下一处实验空间”。
3. 将它改成你自己的欢迎语并保存。
4. 切到浏览器，观察页面自动更新。这叫开发环境的热更新。
5. 在项目根目录的新终端中查看差异：

```powershell
git status
git diff -- frontend/src/App.vue
```

确认只改了预期文字，再保存版本：

```powershell
git add frontend/src/App.vue
git commit -m "调整实验室首页欢迎语"
git log --oneline -3
```

如果终端仍在 frontend 目录，先执行 cd .. 回到项目根目录。

## 理解 Git 的三个位置

工作区（正在编辑的文件） → git add → 暂存区（准备保存的修改） → git commit → 本地仓库（已保存的版本）。

git push 是把本地提交发送到已配置的远程仓库。尚未关联你的 GitHub 仓库时，不执行推送。

## 本课验收

你能说明：npm.cmd run dev 启动的是什么？保存 App.vue 后哪里发生变化？git add 和 git commit 各做什么？为什么 node_modules 不进入仓库？

下一课：从一个小型实验室列表开始学习 JavaScript 数组、对象和 Vue 模板，不要求先读懂完整原型。
