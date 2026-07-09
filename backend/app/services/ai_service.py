from zhipuai import ZhipuAI
import json
import os

# API Key provided by the user
# In production, this should be stored in environment variables
API_KEY = "135c711fa24646509125f1af7ac8068d.VMaQjs1537W1BiYM"

class AIService:
    def __init__(self):
        self.client = ZhipuAI(api_key=API_KEY)

    def chat(self, messages):
        try:
            response = self.client.chat.completions.create(
                model="glm-4-flash", 
                messages=messages,
                stream=False
            )
            return response.choices[0].message.content
        except Exception as e:
            print(f"Error calling ZhipuAI: {e}")
            return "抱歉，我现在无法连接到大脑（AI服务暂时不可用）。"

    def generate_learning_path(self, user_profile):
        prompt = f"""
        你是一个专业的教育顾问。请基于以下学生资料生成一个个性化的学习路径推荐：
        
        学生姓名: {user_profile.get('name')}
        学习目标: {user_profile.get('goals')}
        薄弱环节: {user_profile.get('weaknesses')}
        近期成绩: {user_profile.get('recent_scores')}
        
        请以JSON格式返回，不要包含Markdown代码块标记（如```json），直接返回JSON字符串。
        格式要求如下列表：
        [
            {{
                "stage": "阶段一：基础巩固",
                "duration": "1周",
                "content": "重点复习...",
                "resources": ["视频A", "练习B"]
            }},
            ...
        ]
        """
        messages = [{"role": "user", "content": prompt}]
        content = self.chat(messages)
        return self._clean_json(content)

    def generate_course_guide(self, course_title, course_description):
        prompt = f"""
        请为课程"{course_title}"生成一份详细的学习指南和资料推荐。
        课程简介: {course_description}
        
        请以JSON格式返回，不要包含Markdown代码块标记。格式如下：
        {{
            "learning_objectives": ["目标1", "目标2"],
            "prerequisites": ["先修知识1"],
            "study_plan": [
                {{"week": 1, "topic": "主题", "activities": ["看视频", "做实验"]}}
            ],
            "resources": [
                {{"type": "book", "title": "推荐书籍", "url": ""}},
                {{"type": "article", "title": "相关文章", "url": ""}}
            ]
        }}
        """
        messages = [{"role": "user", "content": prompt}]
        content = self.chat(messages)
        return self._clean_json(content)

    def generate_assessment_questions(self, course_title):
        prompt = f"""
        请为课程"{course_title}"生成3道测试题目，用于评估学生的知识水平（初级、中级、高级）。
        题目应包含单选题。
        
        请直接返回标准JSON格式，不要包含Markdown标记。格式如下：
        [
            {{
                "id": 1,
                "question": "题目内容...",
                "options": ["选项A", "选项B", "选项C", "选项D"],
                "answer": "选项A"
            }},
            ...
        ]
        """
        messages = [{"role": "user", "content": prompt}]
        content = self.chat(messages)
        return self._clean_json(content)

    def evaluate_assessment(self, course_title, questions_and_answers):
        """
        questions_and_answers: List of {question, user_answer, correct_answer}
        """
        prompt = f"""
        学生完成了课程"{course_title}"的入学测试。请根据以下答题情况评估学生的水平，并生成个性化学习计划。
        
        答题情况: {json.dumps(questions_and_answers, ensure_ascii=False)}
        
        请评估学生水平（初级、中级、高级），并生成对应的学习计划。
        请直接返回标准JSON格式，不要包含Markdown标记。格式如下：
        {{
            "level": "初级/中级/高级",
            "comment": "对学生水平的简短评价",
            "plan": [
                {{
                    "stage": "初级阶段",
                    "description": "...",
                    "chapters": [
                         {{"title": "章节1标题", "content": "学习要点..."}},
                         {{"title": "章节2标题", "content": "学习要点..."}}
                    ]
                }},
                {{
                    "stage": "中级阶段",
                    "description": "...",
                    "chapters": [...]
                }},
                {{
                    "stage": "高级阶段",
                    "description": "...",
                    "chapters": [...]
                }}
            ]
        }}
        """
        messages = [{"role": "user", "content": prompt}]
        content = self.chat(messages)
        return self._clean_json(content)

    def generate_topic_content(self, course_title, topic):
        prompt = f"""
        请为课程"{course_title}"中的主题"{topic}"生成一份详细的学习内容。
        内容应包含：
        1. 核心概念讲解
        2. 代码示例（如果是编程类）
        3. 实际应用场景
        4. 总结
        
        请直接返回Markdown格式的内容。
        """
        messages = [{"role": "user", "content": prompt}]
        return self.chat(messages)

    def _clean_json(self, content):
        if content.startswith("```json"):
            content = content[7:]
        if content.startswith("```"):
            content = content[3:]
        if content.endswith("```"):
            content = content[:-3]
        return content.strip()

ai_service = AIService()
