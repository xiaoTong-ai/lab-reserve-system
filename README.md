# 项目名称

智能实验室预约系统

# 业务场景

学生通过系统来预约实验室或者实验室中的设备；管理员通过系统来进行审核；设立AI助手，通过接入大语言模型，可以辅助学生来查找规则、查库存、进行预约。

# 功能实现

学生：登录系统、查看实验室、查询空闲时段、提交预约、查看预约记录、取消预约

管理员：查看学生申请、通过/拒绝申请

AI助手：向学生回答规则、辅助学生来查询空闲、多轮补充预约信息、经过学生确认之后再提交申请

# 技术栈

前端：Vue3、Vite、Element Plus、Axios

后端：Python、FastAPI、SQLAlchemy、JWT

数据库：MySQL

AI：Langchain、ChromaDB、RAG、Tool Calling、LangGraph、SSE

大模型：使用OpenAI兼容协议接入DeepSeek

# Agent能力

对话：实验室助手聊天，前后端联调

RAG：规则 / 开放时间等文档进知识库，按问题检索再回答

Tool Calling：需要实时数据时由模型决定调工具查 MySQL（实验室、设备等）

LangGraph Agent：多轮澄清意图，编排查空闲 → 确认 → 提交预约

SSE：流式输出，过程节点可见（思考 / 调工具 / 最终回复）

# Agent业务流程

![alt text](image.png)
