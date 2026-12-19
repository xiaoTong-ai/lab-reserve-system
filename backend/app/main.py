from fastapi import FastAPI

app = FastAPI(title="智能实验室预约系统")


@app.get("/api/health")
def health():
    return {"status": "ok", "message": "后端已启动"}


# 列表中的每个字典描述一间实验室，暂不从数据库读取。
labs = [
    {
        "id": 1,
        "name": "智能计算实验室",
        "location": "科技楼 A301",
        "capacity": 45,
        "status": "open",
        "description": "面向机器学习、算法研究与课程实验，配备高性能工作站和协作讨论区域。",
        "unavailableReason": None,
    },
    {
        "id": 2,
        "name": "电子创新实验室",
        "location": "科技楼 B205",
        "capacity": 28,
        "status": "open",
        "description": "从电路原型到嵌入式开发，为电子设计与创新实践提供完整实验环境。",
        "unavailableReason": None,
    },
    {
        "id": 3,
        "name": "精密测量实验室",
        "location": "实验楼 C102",
        "capacity": 16,
        "status": "maintenance",
        "description": "提供精密测量与光学实验条件，目前正在进行仪器校准与环境维护。",
        "unavailableReason": "仪器校准与环境维护，恢复时间待定。",
    },
    {
        "id": 4,
        "name": "综合实践实验室",
        "location": "实验楼 D201",
        "capacity": 20,
        "status": "disabled",
        "description": "因场地调整暂停使用，重新开放时间待定。",
        "unavailableReason": "场地调整，重新开放时间待定。",
    },
]


@app.get("/api/labs")
def get_labs():
    return labs
