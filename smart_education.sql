/*
 Navicat Premium Data Transfer

 Source Server         : localhost_3307
 Source Server Type    : MySQL
 Source Server Version : 80044
 Source Host           : localhost:3307
 Source Schema         : smart_education

 Target Server Type    : MySQL
 Target Server Version : 80044
 File Encoding         : 65001

 Date: 30/01/2026 19:20:21
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for chapters
-- ----------------------------
DROP TABLE IF EXISTS `chapters`;
CREATE TABLE `chapters`  (
  `id` int(0) NOT NULL AUTO_INCREMENT,
  `course_id` int(0) DEFAULT NULL,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `order` int(0) DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `course_id`(`course_id`) USING BTREE,
  INDEX `ix_chapters_id`(`id`) USING BTREE,
  CONSTRAINT `chapters_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for courses
-- ----------------------------
DROP TABLE IF EXISTS `courses`;
CREATE TABLE `courses`  (
  `id` int(0) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `difficulty` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime(0) DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `ix_courses_id`(`id`) USING BTREE,
  INDEX `ix_courses_title`(`title`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of courses
-- ----------------------------
INSERT INTO `courses` VALUES (1, 'Python 编程入门', '零基础学习 Python 编程，掌握基础语法和核心概念。', '编程开发', 'Beginner', 'https://placehold.co/600x400/2563eb/white?text=Python', '2026-01-29 07:24:57');
INSERT INTO `courses` VALUES (2, '数据科学基础', '学习如何处理和分析数据，使用 Pandas 和 NumPy。', '数据科学', 'Intermediate', 'https://placehold.co/600x400/059669/white?text=Data+Science', '2026-01-29 07:24:57');
INSERT INTO `courses` VALUES (3, '机器学习实战', '深入理解机器学习算法，并动手实现经典模型。', '人工智能', 'Advanced', 'https://placehold.co/600x400/7c3aed/white?text=Machine+Learning', '2026-01-29 07:24:57');
INSERT INTO `courses` VALUES (4, 'Web 前端开发', '学习 HTML, CSS, JavaScript，构建现代网页。', '前端开发', 'Beginner', 'https://placehold.co/600x400/db2777/white?text=Web+Frontend', '2026-01-29 07:24:57');

-- ----------------------------
-- Table structure for enrollments
-- ----------------------------
DROP TABLE IF EXISTS `enrollments`;
CREATE TABLE `enrollments`  (
  `id` int(0) NOT NULL AUTO_INCREMENT,
  `user_id` int(0) DEFAULT NULL,
  `course_id` int(0) DEFAULT NULL,
  `progress` int(0) DEFAULT NULL,
  `completed` tinyint(1) DEFAULT NULL,
  `enrolled_at` datetime(0) DEFAULT NULL,
  `current_level` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `assessment_result` json,
  `personalized_plan` json,
  `generated_materials` json,
  `assessment_progress` json,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `user_id`(`user_id`) USING BTREE,
  INDEX `course_id`(`course_id`) USING BTREE,
  INDEX `ix_enrollments_id`(`id`) USING BTREE,
  CONSTRAINT `enrollments_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `enrollments_ibfk_2` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of enrollments
-- ----------------------------
INSERT INTO `enrollments` VALUES (1, 1, 1, 100, 1, '2025-12-30 07:24:57', 'Advanced', NULL, NULL, NULL, NULL);
INSERT INTO `enrollments` VALUES (2, 1, 2, 45, 0, '2026-01-19 07:24:57', 'Intermediate', NULL, NULL, NULL, NULL);
INSERT INTO `enrollments` VALUES (3, 2, 1, 0, 0, '2026-01-29 07:29:40', '初级', '[{\"id\": 1, \"answer\": \"A. int\"}, {\"id\": 2, \"answer\": \"B. ===\"}, {\"id\": 3, \"answer\": \"A. 变量赋值\"}, {\"id\": 4, \"answer\": \"D. def func(**args):\"}, {\"id\": 5, \"answer\": \"D. pop\"}, {\"id\": 6, \"answer\": \"B. {x for x in range(10)}\"}, {\"id\": 7, \"answer\": \"D. instance MyClass = class:\"}, {\"id\": 8, \"answer\": \"D. close()\"}]', '[{\"stage\": \"初级阶段\", \"chapters\": [{\"title\": \"第一章：Python基础语法\", \"content\": \"学习Python的基本语法，包括变量赋值、数据类型、运算符等。\"}, {\"title\": \"第二章：控制结构\", \"content\": \"学习if语句、for循环、while循环等控制结构。\"}, {\"title\": \"第三章：函数和模块\", \"content\": \"学习如何定义函数、调用函数，以及如何使用模块。\"}], \"description\": \"巩固Python基础语法，学习变量、数据类型、控制结构等基本概念。\"}, {\"stage\": \"中级阶段\", \"chapters\": [{\"title\": \"第四章：数据结构\", \"content\": \"学习列表、元组、字典和集合的用法。\"}, {\"title\": \"第五章：文件操作\", \"content\": \"学习如何读取和写入文件。\"}, {\"title\": \"第六章：异常处理\", \"content\": \"学习如何处理程序运行中可能出现的错误。\"}], \"description\": \"深入学习Python的数据结构，包括列表、元组、字典和集合，以及文件操作和异常处理。\"}, {\"stage\": \"高级阶段\", \"chapters\": [{\"title\": \"第七章：面向对象编程\", \"content\": \"学习类和对象的概念，以及如何定义和使用类。\"}, {\"title\": \"第八章：高级特性\", \"content\": \"学习装饰器、生成器、迭代器等高级特性。\"}, {\"title\": \"第九章：模块和包\", \"content\": \"学习如何创建和使用模块和包。\"}], \"description\": \"学习面向对象编程，包括类和对象的概念，以及高级特性如装饰器、生成器等。\"}]', '{\"resources\": [{\"url\": \"https://www.amazon.com/Python-Programming-Practical-Projects-Introduction/dp/1491936900\", \"type\": \"book\", \"title\": \"《Python 编程：从入门到实践》\"}, {\"url\": \"https://www.w3schools.com/python/default.asp\", \"type\": \"article\", \"title\": \"Python 编程基础教程\"}, {\"url\": \"https://www.youtube.com/watch?v=3L4w2s7lX7Q\", \"type\": \"video\", \"title\": \"Python 编程入门教程\"}, {\"url\": \"https://www.codecademy.com/learn/introduction-to-python-3\", \"type\": \"online_course\", \"title\": \"Python 编程入门课程\"}], \"study_plan\": [{\"week\": 1, \"topic\": \"Python 简介\", \"activities\": [\"阅读教材\", \"完成在线教程\"]}, {\"week\": 2, \"topic\": \"Python 基础语法\", \"activities\": [\"看视频教程\", \"编写简单程序\"]}, {\"week\": 3, \"topic\": \"数据类型和变量\", \"activities\": [\"学习数据类型\", \"练习变量操作\"]}, {\"week\": 4, \"topic\": \"控制流\", \"activities\": [\"学习条件语句和循环\", \"编写条件语句和循环程序\"]}, {\"week\": 5, \"topic\": \"函数和模块\", \"activities\": [\"学习函数定义和调用\", \"使用标准库模块\"]}, {\"week\": 6, \"topic\": \"文件操作\", \"activities\": [\"学习文件读写\", \"编写文件操作程序\"]}, {\"week\": 7, \"topic\": \"异常处理\", \"activities\": [\"学习异常处理机制\", \"编写异常处理程序\"]}, {\"week\": 8, \"topic\": \"面向对象编程\", \"activities\": [\"学习类和对象\", \"编写面向对象程序\"]}, {\"week\": 9, \"topic\": \"综合练习\", \"activities\": [\"完成综合练习项目\", \"复习和巩固所学知识\"]}], \"prerequisites\": [\"基本的计算机操作能力\"], \"learning_objectives\": [\"掌握 Python 编程基础语法\", \"理解 Python 的核心概念\", \"能够使用 Python 解决简单问题\"]}', NULL);
INSERT INTO `enrollments` VALUES (4, 3, 1, 0, 0, '2026-01-29 13:18:36', NULL, NULL, NULL, '{\"resources\": [{\"url\": \"https://www.amazon.com/Python-Programming-Practice-Introduction-Development/dp/1590282237\", \"type\": \"book\", \"title\": \"《Python 编程：从入门到实践》\"}, {\"url\": \"https://docs.python.org/3/tutorial/index.html\", \"type\": \"article\", \"title\": \"Python 官方文档\"}, {\"url\": \"https://www.amazon.com/Python-Crash-Course-2nd-Development/dp/1593279288\", \"type\": \"book\", \"title\": \"《Python Crash Course》\"}, {\"url\": \"https://www.w3schools.com/python/\", \"type\": \"article\", \"title\": \"《Python 编程语言教程》\"}, {\"url\": \"https://www.youtube.com/playlist?list=PL-osiE80TeTt2d9mqjJ4jV0K6v5Ma3dU6\", \"type\": \"video\", \"title\": \"《Python 编程入门教程》\"}], \"study_plan\": [{\"week\": 1, \"topic\": \"Python 入门\", \"activities\": [\"了解 Python 历史和发展\", \"安装 Python 环境\", \"学习 Python 的基础语法\"]}, {\"week\": 2, \"topic\": \"变量和数据类型\", \"activities\": [\"学习变量定义\", \"掌握基本数据类型\", \"理解数据类型转换\"]}, {\"week\": 3, \"topic\": \"控制流程\", \"activities\": [\"掌握条件语句和循环语句\", \"了解错误和异常处理\"]}, {\"week\": 4, \"topic\": \"函数和模块\", \"activities\": [\"学习如何定义和使用函数\", \"了解模块和包的使用\"]}, {\"week\": 5, \"topic\": \"数据结构\", \"activities\": [\"学习列表、元组、字典和集合的基本操作\", \"了解序列和迭代器的使用\"]}, {\"week\": 6, \"topic\": \"文件操作和输入输出\", \"activities\": [\"学习文件和目录操作\", \"了解标准输入输出和异常处理\"]}, {\"week\": 7, \"topic\": \"综合实践\", \"activities\": [\"完成一个小项目\", \"总结所学知识\", \"复习和测试\"]}], \"prerequisites\": [\"基本的计算机操作能力\"], \"learning_objectives\": [\"理解 Python 编程语言的基础语法\", \"掌握 Python 的核心数据结构和控制流程\", \"学会使用 Python 解决基本编程问题\", \"培养编程思维和逻辑推理能力\"]}', NULL);
INSERT INTO `enrollments` VALUES (5, 4, 1, 0, 0, '2026-01-29 13:22:16', '初级', '[{\"id\": 1, \"answer\": \"a = 5\"}, {\"id\": 2, \"answer\": \"variable is list\"}, {\"id\": 3, \"answer\": \"列表推导式\"}, {\"id\": 4, \"answer\": \"function_name(): pass; function_name()\"}, {\"id\": 5, \"answer\": \"try: x / y; except ZeroDivisionError: return\"}, {\"id\": 6, \"answer\": \"def factorial(n): if n == 0: return 1; else: return n * factorial(n + 1)\"}]', '[{\"stage\": \"初级阶段\", \"chapters\": [{\"title\": \"Python基础语法\", \"content\": \"学习Python的基本语法，包括变量、数据类型、运算符等。\"}, {\"title\": \"控制流\", \"content\": \"了解if语句、循环（for和while）以及break和continue语句。\"}, {\"title\": \"函数和模块\", \"content\": \"学习如何定义和使用函数，以及如何导入和使用模块。\"}, {\"title\": \"错误和异常处理\", \"content\": \"了解Python的错误类型，以及如何使用try-except语句处理异常。\"}], \"description\": \"掌握Python编程的基础语法和概念。\"}, {\"stage\": \"中级阶段\", \"chapters\": [{\"title\": \"列表和字典\", \"content\": \"学习列表和字典的高级用法，包括列表推导式、字典推导式等。\"}, {\"title\": \"文件操作\", \"content\": \"学习如何使用open函数读写文件，以及如何处理文件I/O异常。\"}, {\"title\": \"类和对象\", \"content\": \"学习面向对象编程的基本概念，包括类、对象、继承和多态。\"}, {\"title\": \"高级控制流\", \"content\": \"学习更高级的控制流语句，如异常处理、上下文管理器等。\"}], \"description\": \"深化对Python编程语言的理解，学习更高级的编程技巧。\"}, {\"stage\": \"高级阶段\", \"chapters\": [{\"title\": \"高级库\", \"content\": \"学习使用如NumPy、Pandas、Matplotlib等高级库。\"}, {\"title\": \"网络编程\", \"content\": \"学习使用socket编程进行网络通信。\"}, {\"title\": \"并发编程\", \"content\": \"学习多线程和多进程编程，以及异步编程的概念。\"}, {\"title\": \"测试和调试\", \"content\": \"学习如何编写单元测试，以及如何进行代码调试。\"}], \"description\": \"学习Python的高级特性和库，以及如何在实际项目中应用。\"}]', '{\"resources\": [{\"url\": \"https://www.amazon.com/Python-Programming-Practical-Projects-Learn/dp/1491936904\", \"type\": \"book\", \"title\": \"《Python 编程：从入门到实践》\"}, {\"url\": \"https://docs.python.org/3/tutorial/index.html\", \"type\": \"article\", \"title\": \"Python 编程教程\"}, {\"url\": \"https://www.youtube.com/watch?v=5YRlJt7wzJ4\", \"type\": \"video\", \"title\": \"Python 编程入门教程\"}, {\"url\": \"https://www.codecademy.com/learn/introduction-to-python-3\", \"type\": \"online_course\", \"title\": \"Python 编程入门课程\"}, {\"url\": \"https://realpython.com/best-practices-python-programming/\", \"type\": \"article\", \"title\": \"Python 编程最佳实践\"}], \"study_plan\": [{\"week\": 1, \"topic\": \"Python 简介\", \"activities\": [\"阅读教材\", \"观看教学视频\", \"完成练习题\"]}, {\"week\": 2, \"topic\": \"Python 基础语法\", \"activities\": [\"学习变量和数据类型\", \"学习控制流语句\", \"编写简单的程序\"]}, {\"week\": 3, \"topic\": \"函数和模块\", \"activities\": [\"学习函数定义和调用\", \"学习模块和包的使用\", \"编写模块化的程序\"]}, {\"week\": 4, \"topic\": \"数据结构和算法\", \"activities\": [\"学习列表、元组、字典和集合\", \"学习基本的算法和排序\", \"使用数据结构解决实际问题\"]}, {\"week\": 5, \"topic\": \"文件操作和异常处理\", \"activities\": [\"学习文件读写操作\", \"学习异常处理机制\", \"编写健壮的程序\"]}, {\"week\": 6, \"topic\": \"面向对象编程\", \"activities\": [\"学习类和对象的概念\", \"学习继承和多态\", \"编写面向对象的程序\"]}, {\"week\": 7, \"topic\": \"综合练习\", \"activities\": [\"完成综合练习项目\", \"复习之前所学内容\", \"准备期末考试\"]}], \"prerequisites\": [\"计算机基础知识\"], \"learning_objectives\": [\"掌握 Python 编程的基础语法\", \"理解 Python 的核心概念\", \"能够使用 Python 编写简单的程序\", \"熟悉 Python 的开发环境\"]}', NULL);
INSERT INTO `enrollments` VALUES (6, 3, 2, 0, 0, '2026-01-30 05:55:46', NULL, NULL, NULL, NULL, NULL);
INSERT INTO `enrollments` VALUES (7, 3, 3, 0, 0, '2026-01-30 05:56:54', '初级', '[{\"id\": 1, \"answer\": \"D. 聚类算法\"}, {\"id\": 2, \"answer\": \"C. 精确率\"}, {\"id\": 3, \"answer\": \"D. 卷积层\"}, {\"id\": 4, \"answer\": \"D. 预测值\"}]', '[{\"stage\": \"初级阶段\", \"chapters\": [{\"title\": \"机器学习基础\", \"content\": \"了解机器学习的定义、分类和应用场景。\"}, {\"title\": \"监督学习算法\", \"content\": \"学习线性回归、逻辑回归、决策树等算法的基本原理和实现。\"}, {\"title\": \"无监督学习算法\", \"content\": \"了解聚类算法、关联规则学习等算法的基本原理和实现。\"}, {\"title\": \"模型评估\", \"content\": \"学习使用准确率、召回率、F1分数等指标来评估模型性能。\"}], \"description\": \"此阶段重点学习机器学习的基本概念、算法和实现。\"}, {\"stage\": \"中级阶段\", \"chapters\": [{\"title\": \"深度学习基础\", \"content\": \"了解神经网络的基本结构和工作原理。\"}, {\"title\": \"卷积神经网络\", \"content\": \"学习卷积层、池化层等在图像处理中的应用。\"}, {\"title\": \"模型优化\", \"content\": \"学习如何使用梯度下降、正则化等技术来优化模型。\"}, {\"title\": \"特征工程\", \"content\": \"学习如何选择和构造有效的特征以提高模型性能。\"}], \"description\": \"此阶段深入学习特定算法的实现细节和优化技巧。\"}, {\"stage\": \"高级阶段\", \"chapters\": [{\"title\": \"高级深度学习\", \"content\": \"学习RNN、LSTM、Transformer等高级神经网络结构。\"}, {\"title\": \"强化学习\", \"content\": \"了解马尔可夫决策过程、Q学习、深度Q网络等算法。\"}, {\"title\": \"迁移学习\", \"content\": \"学习如何使用预训练模型进行迁移学习。\"}, {\"title\": \"实践项目\", \"content\": \"参与实际项目，将所学知识应用于解决实际问题。\"}], \"description\": \"此阶段学习机器学习的最新研究进展和高级应用。\"}]', NULL, NULL);

-- ----------------------------
-- Table structure for learning_logs
-- ----------------------------
DROP TABLE IF EXISTS `learning_logs`;
CREATE TABLE `learning_logs`  (
  `id` int(0) NOT NULL AUTO_INCREMENT,
  `user_id` int(0) DEFAULT NULL,
  `course_id` int(0) DEFAULT NULL,
  `date` datetime(0) DEFAULT NULL,
  `duration_minutes` int(0) DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `user_id`(`user_id`) USING BTREE,
  INDEX `course_id`(`course_id`) USING BTREE,
  INDEX `ix_learning_logs_id`(`id`) USING BTREE,
  CONSTRAINT `learning_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `learning_logs_ibfk_2` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 8 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of learning_logs
-- ----------------------------
INSERT INTO `learning_logs` VALUES (1, 1, 3, '2026-01-29 10:00:00', 55);
INSERT INTO `learning_logs` VALUES (2, 1, 2, '2026-01-28 10:00:00', 55);
INSERT INTO `learning_logs` VALUES (3, 1, 1, '2026-01-27 10:00:00', 39);
INSERT INTO `learning_logs` VALUES (4, 1, 4, '2026-01-26 10:00:00', 96);
INSERT INTO `learning_logs` VALUES (5, 1, 1, '2026-01-25 10:00:00', 117);
INSERT INTO `learning_logs` VALUES (6, 1, 2, '2026-01-24 10:00:00', 21);
INSERT INTO `learning_logs` VALUES (7, 1, 1, '2026-01-23 10:00:00', 4);

-- ----------------------------
-- Table structure for notes
-- ----------------------------
DROP TABLE IF EXISTS `notes`;
CREATE TABLE `notes`  (
  `id` int(0) NOT NULL AUTO_INCREMENT,
  `user_id` int(0) DEFAULT NULL,
  `chapter_id` int(0) DEFAULT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` datetime(0) DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `user_id`(`user_id`) USING BTREE,
  INDEX `chapter_id`(`chapter_id`) USING BTREE,
  INDEX `ix_notes_id`(`id`) USING BTREE,
  CONSTRAINT `notes_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `notes_ibfk_2` FOREIGN KEY (`chapter_id`) REFERENCES `chapters` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for topic_contents
-- ----------------------------
DROP TABLE IF EXISTS `topic_contents`;
CREATE TABLE `topic_contents`  (
  `id` int(0) NOT NULL AUTO_INCREMENT,
  `course_id` int(0) DEFAULT NULL,
  `topic` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` datetime(0) DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `course_id`(`course_id`) USING BTREE,
  INDEX `ix_topic_contents_topic`(`topic`) USING BTREE,
  INDEX `ix_topic_contents_id`(`id`) USING BTREE,
  CONSTRAINT `topic_contents_ibfk_1` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of topic_contents
-- ----------------------------
INSERT INTO `topic_contents` VALUES (1, 1, 'Python 简介', '# Python 编程入门 - Python 简介\n\n## 1. 核心概念讲解\n\n### 1.1 Python 简介\n\nPython 是一种广泛使用的高级编程语言，以其简洁明了的语法和强大的库支持而闻名。Python 被设计为易于学习和阅读，同时具备强大的功能，可以用于多种编程任务，包括网站开发、数据分析、人工智能等。\n\n### 1.2 Python 的特点\n\n- **简单易学**：Python 语法接近英语，易于阅读和编写。\n- **跨平台**：Python 可以在多种操作系统上运行。\n- **丰富的库**：Python 拥有丰富的标准库和第三方库，支持多种编程任务。\n- **解释型语言**：Python 是解释型语言，代码不需要编译，直接运行。\n- **动态类型**：Python 在运行时确定变量的类型，使得代码更加灵活。\n\n### 1.3 Python 的应用领域\n\n- **Web 开发**：使用 Django、Flask 等框架开发网站。\n- **数据分析**：使用 Pandas、NumPy 等库进行数据分析。\n- **人工智能**：使用 TensorFlow、Keras 等库进行机器学习和深度学习。\n- **自动化脚本**：编写自动化脚本，简化日常任务。\n\n## 2. 代码示例\n\n以下是一个简单的 Python 代码示例，用于计算两个数字的和：\n\n```python\n# 定义一个函数，用于计算两个数字的和\ndef add_numbers(a, b):\n    return a + b\n\n# 调用函数并打印结果\nresult = add_numbers(3, 5)\nprint(\"The sum is:\", result)\n```\n\n## 3. 实际应用场景\n\n### 3.1 Web 开发\n\n使用 Python 和 Django 框架开发一个简单的博客网站：\n\n```python\n# 导入 Django 的 models 模块\nfrom django.db import models\n\n# 定义一个模型，用于表示博客文章\nclass Blog(models.Model):\n    title = models.CharField(max_length=200)\n    content = models.TextField()\n\n# 在终端运行以下命令以创建数据库表\n# python manage.py makemigrations\n# python manage.py migrate\n```\n\n### 3.2 数据分析\n\n使用 Pandas 库读取 CSV 文件并进行数据分析：\n\n```python\n# 导入 Pandas 模块\nimport pandas as pd\n\n# 读取 CSV 文件\ndata = pd.read_csv(\"data.csv\")\n\n# 打印数据的前几行\nprint(data.head())\n\n# 计算数据的平均值\nprint(data.mean())\n```\n\n### 3.3 人工智能\n\n使用 TensorFlow 框架进行简单的神经网络训练：\n\n```python\n# 导入 TensorFlow 模块\nimport tensorflow as tf\n\n# 定义一个简单的神经网络\nmodel = tf.keras.models.Sequential([\n    tf.keras.layers.Dense(10, activation=\'relu\', input_shape=(784,)),\n    tf.keras.layers.Dense(1, activation=\'sigmoid\')\n])\n\n# 编译模型\nmodel.compile(optimizer=\'adam\', loss=\'binary_crossentropy\', metrics=[\'accuracy\'])\n\n# 训练模型\nmodel.fit(x_train, y_train, epochs=10)\n```\n\n## 4. 总结\n\nPython 是一种功能强大且易于学习的编程语言，适用于多种编程任务。通过学习 Python 的核心概念、代码示例和实际应用场景，您可以掌握 Python 编程，并将其应用于各种项目。', '2026-01-29 07:52:33');
INSERT INTO `topic_contents` VALUES (2, 1, 'Python 基础语法', '# Python 编程入门 - Python 基础语法\n\n## 1. 核心概念讲解\n\n### 1.1 Python 简介\n\nPython 是一种解释型、高级、通用型编程语言。它具有简洁的语法，易于学习，广泛应用于网站开发、数据分析、人工智能等领域。\n\n### 1.2 Python 数据类型\n\n- **数字类型**：整数（int）、浮点数（float）、复数（complex）\n- **字符串类型**：用于存储文本数据，使用单引号（\'”）或双引号（\"”）表示\n- **布尔类型**：True 或 False，用于逻辑运算\n- **列表类型**：有序集合，可以存储不同类型的数据\n- **元组类型**：有序集合，不可变，类似于列表\n- **字典类型**：无序集合，键值对形式，用于存储关联数据\n- **集合类型**：无序集合，用于存储不重复的元素\n\n### 1.3 运算符\n\n- **算术运算符**：加（+）、减（-）、乘（*）、除（/）、乘方（**）、取模（%）、整除（//）\n- **比较运算符**：等于（==）、不等于（!=）、大于（>）、小于（<）、大于等于（>=）、小于等于（<=）\n- **逻辑运算符**：与（and）、或（or）、非（not）\n\n### 1.4 控制流\n\n- **条件语句**：if、elif、else\n- **循环语句**：for、while\n\n## 2. 代码示例\n\n```python\n# 输出 Hello World\nprint(\"Hello World\")\n\n# 变量赋值\nname = \"Alice\"\nage = 25\n\n# 数据类型转换\nage_float = float(age)\n\n# 列表操作\nnumbers = [1, 2, 3, 4, 5]\nprint(numbers[0])  # 输出列表第一个元素\nnumbers.append(6)  # 添加元素\nprint(numbers)  # 输出修改后的列表\n\n# 循环语句\nfor i in range(1, 6):\n    print(i)\n\n# 条件语句\nif age > 18:\n    print(\"成年人\")\nelse:\n    print(\"未成年人\")\n```\n\n## 3. 实际应用场景\n\n- **数据处理**：使用 Python 进行数据分析、数据挖掘等\n- **网站开发**：使用 Django、Flask 等框架进行网站开发\n- **人工智能**：使用 TensorFlow、PyTorch 等库进行机器学习、深度学习等\n- **自动化脚本**：使用 Python 编写自动化脚本，提高工作效率\n\n## 4. 总结\n\n本主题介绍了 Python 编程语言的基础语法，包括数据类型、运算符、控制流等核心概念。通过学习这些知识，可以为进一步学习 Python 编程打下坚实的基础。在实际应用中，Python 可以用于各种场景，如数据处理、网站开发、人工智能等。', '2026-01-29 13:24:39');
INSERT INTO `topic_contents` VALUES (3, 1, 'Python 入门', '# Python 编程入门 - Python 入门\n\n## 1. 核心概念讲解\n\n### 1.1 Python 简介\nPython 是一种广泛使用的高级编程语言，以其简洁的语法和强大的标准库而闻名。它被设计成易于学习，同时也非常适合快速开发。\n\n### 1.2 Python 的特点\n- **解释型**：Python 代码不需要编译，可以直接运行。\n- **动态类型**：变量在使用时不需要明确指定类型。\n- **面向对象**：支持面向对象编程（OOP）。\n- **跨平台**：可以在多种操作系统上运行。\n\n### 1.3 Python 的安装\n安装 Python 通常通过其官方网站提供的安装包进行，安装后确保 Python 的命令行工具可用。\n\n## 2. 代码示例\n\n```python\n# 打印 \"Hello, World!\"\nprint(\"Hello, World!\")\n\n# 变量和数据类型\nname = \"Alice\"\nage = 30\nheight = 5.5  # 单位为米\n\n# 控制流\nif age > 18:\n    print(\"Alice 是成年人\")\nelse:\n    print(\"Alice 是未成年人\")\n\n# 循环\nfor i in range(5):\n    print(i)\n\n# 函数定义\ndef greet(name):\n    return f\"Hello, {name}!\"\n\nprint(greet(\"Bob\"))\n```\n\n## 3. 实际应用场景\n\n- **Web 开发**：使用 Django、Flask 等框架可以快速开发 Web 应用。\n- **数据分析**：Pandas、NumPy 等库可以帮助处理和分析数据。\n- **自动化脚本**：Python 可以用于编写自动化脚本，简化日常任务。\n- **科学计算**：SciPy、Matplotlib 等库可以用于科学计算和可视化。\n\n## 4. 总结\n\n本节介绍了 Python 的基本概念，包括其特点、安装方法以及一些简单的代码示例。Python 是一种功能强大的编程语言，适合初学者学习和使用。在实际应用中，Python 可以应用于多个领域，如 Web 开发、数据分析、自动化脚本等。希望同学们通过学习本节内容，能够对 Python 编程有一个初步的认识。', '2026-01-30 04:21:34');
INSERT INTO `topic_contents` VALUES (4, 1, '控制流程', '# Python 编程入门 - 控制流程\n\n## 1. 核心概念讲解\n\n控制流程是编程中非常核心的部分，它允许程序根据不同的条件执行不同的代码块。在Python中，控制流程主要依靠以下几种语句：\n\n- **条件语句**：使用`if`、`elif`和`else`来根据条件执行代码。\n- **循环语句**：包括`for`和`while`，用于重复执行代码块。\n- **跳转语句**：如`break`和`continue`，用于在循环中提前退出或跳过当前迭代。\n\n### 条件语句\n\n条件语句允许程序根据某个条件是否为真来执行不同的代码块。以下是Python中条件语句的基本结构：\n\n```python\nif condition:\n    # 当条件为真时执行的代码块\nelif another_condition:\n    # 当第一个条件为假但第二个条件为真时执行的代码块\nelse:\n    # 当所有条件都为假时执行的代码块\n```\n\n### 循环语句\n\n循环语句用于重复执行代码块，直到满足特定条件。Python提供了两种循环语句：\n\n- **for循环**：用于迭代序列（如列表、元组、字典、集合或字符串）中的元素。\n- **while循环**：用于重复执行代码块，直到满足特定条件。\n\n#### for循环\n\n```python\nfor element in iterable:\n    # 对 iterable 中的每个元素执行的代码块\n```\n\n#### while循环\n\n```python\nwhile condition:\n    # 当条件为真时执行的代码块\n```\n\n### 跳转语句\n\n跳转语句允许在循环中提前退出或跳过当前迭代。\n\n- **break**：立即退出最近的循环。\n- **continue**：跳过当前迭代，继续下一次迭代。\n\n## 2. 代码示例\n\n以下是一些简单的Python代码示例，用于演示控制流程的概念：\n\n### 条件语句示例\n\n```python\nage = 18\nif age >= 18:\n    print(\"You are an adult.\")\nelif age >= 13:\n    print(\"You are a teenager.\")\nelse:\n    print(\"You are a child.\")\n```\n\n### 循环语句示例\n\n#### for循环\n\n```python\nfor i in range(5):\n    print(i)\n```\n\n#### while循环\n\n```python\ncount = 0\nwhile count < 5:\n    print(count)\n    count += 1\n```\n\n### 跳转语句示例\n\n```python\nfor i in range(5):\n    if i == 3:\n        continue\n    print(i)\n```\n\n## 3. 实际应用场景\n\n控制流程在编程中的应用非常广泛，以下是一些实际应用场景：\n\n- **用户输入验证**：根据用户输入验证是否满足特定条件，如年龄验证、密码强度验证等。\n- **数据处理**：处理大量数据时，根据数据的不同特性进行分类和筛选。\n- **游戏开发**：根据游戏逻辑控制游戏流程，如角色行动、怪物AI等。\n\n## 4. 总结\n\n控制流程是编程中非常核心的部分，它允许程序根据不同的条件执行不同的代码块。通过学习条件语句、循环语句和跳转语句，我们可以编写出更加灵活和高效的程序。掌握控制流程对于提高编程能力至关重要。', '2026-01-30 04:37:34');
INSERT INTO `topic_contents` VALUES (5, 1, '变量和数据类型', '# Python 编程入门 - 变量和数据类型\n\n## 1. 核心概念讲解\n\n### 变量\n变量是存储数据的容器，它允许我们给数据一个名称，以便在程序中引用。在Python中，变量不需要显式声明类型，变量名和值在赋值时自动关联。\n\n### 数据类型\n数据类型定义了变量可以存储的数据种类。Python支持多种数据类型，包括数字、字符串、列表、字典、元组等。\n\n#### 常见数据类型\n- **数字（Numbers）**：包括整数（int）、浮点数（float）和复数（complex）。\n- **字符串（Strings）**：用于存储文本数据，由双引号（\"”）或单引号（\'”）包围。\n- **布尔值（Booleans）**：表示真（True）或假（False）。\n- **列表（Lists）**：有序集合，可以包含不同类型的数据。\n- **元组（Tuples）**：有序集合，不可变，类似于列表。\n- **字典（Dictionaries）**：无序集合，由键值对组成。\n- **集合（Sets）**：无序集合，元素不重复。\n\n## 2. 代码示例\n\n```python\n# 整数\nage = 25\n\n# 浮点数\nheight = 5.8\n\n# 字符串\nname = \"Alice\"\n\n# 布尔值\nis_student = True\n\n# 列表\nfruits = [\"apple\", \"banana\", \"cherry\"]\n\n# 元组\ncoordinates = (10, 20)\n\n# 字典\nperson = {\"name\": \"Bob\", \"age\": 30}\n\n# 集合\nunique_numbers = {1, 2, 3, 4, 5}\n```\n\n## 3. 实际应用场景\n\n- **变量**：在计算器程序中存储用户输入的数值。\n- **数据类型**：在用户信息系统中存储用户的姓名（字符串）、年龄（整数）和性别（布尔值）。\n\n## 4. 总结\n\n变量和数据类型是编程的基础，它们允许我们存储和操作数据。在Python中，变量的使用非常灵活，不需要显式声明类型。了解不同的数据类型及其应用场景对于编写有效的Python程序至关重要。', '2026-01-30 04:43:35');

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users`  (
  `id` int(0) NOT NULL AUTO_INCREMENT,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `hashed_password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `full_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT NULL,
  `is_admin` tinyint(1) DEFAULT NULL,
  `created_at` datetime(0) DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `ix_users_email`(`email`) USING BTREE,
  INDEX `ix_users_id`(`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of users
-- ----------------------------
INSERT INTO `users` VALUES (1, 'test@example.com', '$2b$12$wd4c4wMKObGd0slIDZFUhuzRKoXcY6JwPehjMhBHpesXpUsEAIUCq', 'Test Student', 1, 0, '2026-01-29 07:24:57');
INSERT INTO `users` VALUES (2, '1669892347@qq.com', '$2b$12$wtE1DApTxHxYLHcJaIhugulyhUmv3uzn.kOGzI.yesjaznzVSoDPG', '王', 1, 1, '2026-01-29 07:29:32');
INSERT INTO `users` VALUES (3, '1545@qq.com', '$2b$12$kPKvFSfmW89l/AAg3nMiUuMOSpVuD88Mbs6ZbfR88mf25KWG/YrU.', '饿啊', 1, 0, '2026-01-29 13:18:16');
INSERT INTO `users` VALUES (4, '123@qq.com', '$2b$12$21jy7RFPKDVyPBkoMSfwiuGLB3lQiOsYpdW0dxfz8Ngqdr3uAqqZm', '娃都会', 1, 0, '2026-01-29 13:21:53');

SET FOREIGN_KEY_CHECKS = 1;
