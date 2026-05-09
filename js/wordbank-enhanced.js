/**
 * SmartType Pro - Enhanced Word Bank with Difficulty Classification
 * Comprehensive typing texts database with accurate difficulty metrics
 */

const EnhancedWordBank = {
    // 难度评估算法
    calculateDifficulty(text, language) {
        const metrics = {
            length: text.length,
            avgWordLength: 0,
            uniqueChars: new Set(text).size,
            punctuationDensity: 0,
            complexWords: 0
        };

        if (language === 'english') {
            const words = text.split(/\s+/);
            metrics.avgWordLength = words.reduce((sum, w) => sum + w.length, 0) / words.length;
            metrics.punctuationDensity = (text.match(/[^\w\s]/g) || []).length / text.length;
            metrics.complexWords = words.filter(w => w.length > 7).length / words.length;
        } else {
            // 中文难度评估
            const chars = text.replace(/\s/g, '');
            const complexChars = chars.match(/[瀚巍蕴髓瀚巍蕴髓瀚巍蕴髓瀚巍蕴髓瀚巍蕴髓瀚巍蕴髓瀚巍蕴髓瀚巍蕴髓]/g) || [];
            metrics.complexWords = complexChars.length / chars.length;
            metrics.punctuationDensity = (text.match(/[，。！？、；：""''（）]/g) || []).length / text.length;
        }

        // 综合难度评分 (0-100)
        let score = 0;
        score += Math.min(30, metrics.length / 10); // 长度占比
        score += Math.min(25, metrics.avgWordLength * 3); // 平均词长
        score += Math.min(20, metrics.uniqueChars / 5); // 字符多样性
        score += Math.min(15, metrics.punctuationDensity * 100); // 标点密度
        score += Math.min(10, metrics.complexWords * 50); // 复杂词汇

        return Math.round(score);
    },

    // 中文词库 - 扩展版
    chinese: {
        beginner: {
            name: '初级',
            description: '基础常用字词，适合入门练习',
            difficultyRange: '0-30',
            chars: '的一是了我不在人们有来他这中大为上个国地以要时年动',
            words: [
                '中国', '北京', '上海', '世界', '朋友', '家人', '学习', '工作',
                '生活', '时间', '今天', '天气', '大家', '喜欢', '电脑', '手机',
                '网络', '软件', '程序', '开发', '设计', '产品', '用户', '体验'
            ],
            sentences: [
                { text: '你好世界。', difficulty: 5 },
                { text: '今天天气很好。', difficulty: 8 },
                { text: '我喜欢学习编程。', difficulty: 12 },
                { text: '这是一个测试。', difficulty: 6 },
                { text: '大家新年快乐。', difficulty: 10 },
                { text: '祝你学习进步。', difficulty: 11 },
                { text: '坚持就是胜利。', difficulty: 10 },
                { text: '每天进步一点点。', difficulty: 12 },
                { text: '加油，你可以的。', difficulty: 11 },
                { text: '让我们一起努力。', difficulty: 13 }
            ],
            paragraphs: [
                {
                    text: '今天天气晴朗，阳光明媚。我们一家人去公园散步，孩子们在草地上奔跑嬉戏，微风吹拂着脸颊，让人感到十分惬意。这样的好天气真是难得，我们应该好好珍惜。',
                    difficulty: 15,
                    source: '原创',
                    tags: ['生活', '日常']
                },
                {
                    text: '学习编程需要耐心和毅力。刚开始可能会觉得很难，但只要坚持练习，慢慢就会找到感觉。就像学骑车一样，摔几次之后自然就学会了。加油！',
                    difficulty: 18,
                    source: '原创',
                    tags: ['编程', '励志']
                },
                {
                    text: '春天来了，花儿开了，小鸟在树上唱歌。小草从土里钻出来，嫩绿嫩绿的。孩子们在公园里放风筝，笑声传得很远很远。',
                    difficulty: 12,
                    source: '原创',
                    tags: ['自然', '春天']
                },
                {
                    text: '我的家在一个小城市里。那里有清清的小河，有绿绿的山。每天早上，我都能听到鸟儿唱歌。我爱我的家乡。',
                    difficulty: 14,
                    source: '原创',
                    tags: ['家乡', '自然']
                },
                {
                    text: '小猫是一种可爱的动物。它有软软的毛，有尖尖的耳朵。小猫喜欢吃鱼，喜欢晒太阳。很多人喜欢养小猫做宠物。',
                    difficulty: 16,
                    source: '原创',
                    tags: ['动物', '宠物']
                },
                {
                    text: '读书是一件快乐的事情。书里有好多有趣的故事，有好多有用的知识。每天读一点书，可以让我们变得更聪明。',
                    difficulty: 15,
                    source: '原创',
                    tags: ['读书', '学习']
                }
            ]
        },

        intermediate: {
            name: '中级',
            description: '常用词汇和中等长度句子',
            difficultyRange: '31-55',
            chars: '们学到能下那得多而个们和也就时么还道么把当么再',
            words: [
                '人工智能', '机器学习', '数据分析', '项目管理', '产品设计',
                '用户体验', '技术架构', '系统开发', '前端开发', '后端开发',
                '数据库', '服务器', '云计算', '大数据', '算法优化',
                '团队协作', '敏捷开发', '代码规范', '性能优化', '安全防护'
            ],
            sentences: [
                { text: '人工智能正在改变我们的生活。', difficulty: 32 },
                { text: '学习编程需要大量的练习和积累。', difficulty: 35 },
                { text: '好的代码规范可以提高团队协作效率。', difficulty: 38 },
                { text: '用户体验是产品成功的关键因素。', difficulty: 36 },
                { text: '我们应该不断学习新技术来提升自己。', difficulty: 37 },
                { text: '团队协作可以创造出更好的产品。', difficulty: 34 },
                { text: '敏捷开发方法可以帮助我们更快地迭代。', difficulty: 40 },
                { text: '数据分析可以帮我们做出更好的决策。', difficulty: 38 },
                { text: '云计算为企业提供了更灵活的IT解决方案。', difficulty: 42 },
                { text: '网络安全是我们必须重视的问题。', difficulty: 35 }
            ],
            paragraphs: [
                {
                    text: '在当今快速发展的科技时代，人工智能已经成为了各行各业的热门话题。从智能助手到自动驾驶，从医疗诊断到金融风控，人工智能正在深刻地改变着我们的生活方式。作为技术从业者，我们应该积极学习和掌握相关技能，为未来的发展做好准备。',
                    difficulty: 48,
                    source: '原创',
                    tags: ['科技', '人工智能']
                },
                {
                    text: '编程是一门需要持续学习和实践的技能。仅仅阅读书籍或观看视频教程是不够的，最重要的是动手编写代码。每完成一个项目，你都会有新的收获和成长。同时，阅读优秀的开源代码也是提升编程能力的好方法。记住，代码量决定技术水平，坚持写代码，你一定会成为一名优秀的程序员。',
                    difficulty: 52,
                    source: '原创',
                    tags: ['编程', '学习']
                },
                {
                    text: '团队协作在现代软件开发中扮演着至关重要的角色。一个人的力量是有限的，但一个团结的团队可以创造出令人惊叹的成果。良好的沟通、明确的分工和相互信任是团队成功的基础。在团队中，我们要学会倾听他人的意见，尊重不同的观点，共同为实现目标而努力。',
                    difficulty: 50,
                    source: '原创',
                    tags: ['团队', '协作']
                },
                {
                    text: '用户体验设计是一门综合性的学科，它涉及到心理学、设计学、人机交互等多个领域。一个好的用户体验设计能够让产品更加易用、更加符合用户的需求。在进行用户体验设计时，我们需要深入了解用户的行为习惯和痛点，通过不断的测试和迭代来优化产品。',
                    difficulty: 54,
                    source: '原创',
                    tags: ['设计', '用户体验']
                },
                {
                    text: '数据驱动决策是现代企业的重要特征。通过对海量数据的收集和分析，企业可以更好地了解市场趋势、用户行为和业务状况。数据分析不仅能够帮助我们发现问题，还能够预测未来的发展趋势。因此，掌握数据分析技能对于职场人士来说越来越重要。',
                    difficulty: 53,
                    source: '原创',
                    tags: ['数据', '分析']
                },
                {
                    text: '敏捷开发是一种以人为本、迭代式的软件开发方法。它强调快速响应变化、持续交付价值。在敏捷开发中，团队通过短周期的迭代来不断完善产品，每个迭代周期结束都会交付可用的软件。这种方法能够显著降低项目风险，提高产品质量。',
                    difficulty: 51,
                    source: '原创',
                    tags: ['敏捷', '开发']
                }
            ]
        },

        advanced: {
            name: '高级',
            description: '专业术语和复杂段落',
            difficultyRange: '56-75',
            words: [
                '深度学习', '神经网络', '自然语言处理', '计算机视觉',
                '分布式系统', '微服务架构', '容器化部署', '持续集成',
                '全栈开发', '响应式设计', '前端工程化', '后端服务化',
                '高可用架构', '负载均衡', '缓存策略', '消息队列',
                '搜索引擎优化', '社交媒体营销', '商业智能分析', '数字化转型'
            ],
            sentences: [
                { text: '深度学习是人工智能的一个重要分支，它通过构建多层神经网络来模拟人脑的学习过程。', difficulty: 62 },
                { text: '微服务架构将应用程序拆分为多个小型、独立部署的服务，每个服务负责特定的业务功能。', difficulty: 65 },
                { text: '持续集成和持续部署（CI/CD）可以大大缩短软件开发周期，提高交付效率。', difficulty: 63 },
                { text: '响应式设计使网站能够在不同尺寸的设备上提供良好的用户体验。', difficulty: 58 },
                { text: '分布式系统设计需要考虑数据一致性、容错性和可扩展性等多个方面。', difficulty: 68 }
            ],
            paragraphs: [
                {
                    text: '在数字化转型的浪潮中，企业需要重新思考自己的业务模式和运营方式。云计算、大数据、人工智能等新技术为企业的数字化转型提供了强大的支持。然而，数字化转型不仅仅是技术的升级，更是组织文化和管理理念的变革。企业需要培养数字化人才，建立敏捷的组织架构，才能在这场变革中脱颖而出。',
                    difficulty: 72,
                    source: '原创',
                    tags: ['数字化', '转型']
                },
                {
                    text: '深度学习技术在近年来取得了突破性的进展，特别是在计算机视觉和自然语言处理领域。卷积神经网络（CNN）在图像识别任务中的准确率已经超过了人类水平，而Transformer架构的提出更是革新了自然语言处理领域。这些技术的进步为智能应用的发展开辟了广阔的空间。',
                    difficulty: 74,
                    source: '原创',
                    tags: ['深度学习', '人工智能']
                },
                {
                    text: '高可用架构设计是分布式系统的核心挑战之一。为了保证系统的可用性，我们需要采用多副本、负载均衡、故障转移等技术手段。同时，还需要建立完善的监控和告警系统，及时发现和处理潜在的问题。在设计高可用系统时，我们需要权衡可用性、一致性和分区容错性之间的关系，根据业务需求做出合理的取舍。',
                    difficulty: 73,
                    source: '原创',
                    tags: ['架构', '分布式']
                },
                {
                    text: '微服务架构虽然带来了灵活性和可扩展性，但也引入了分布式系统的复杂性。服务间的通信、数据一致性、服务发现、熔断降级等问题都需要仔细考虑。服务网格（Service Mesh）的出现为解决这些问题提供了新的思路，它将服务治理逻辑下沉到基础设施层，使开发者能够更专注于业务逻辑的实现。',
                    difficulty: 75,
                    source: '原创',
                    tags: ['微服务', '架构']
                },
                {
                    text: '容器化技术已经成为现代应用部署的标准方式。Docker等容器技术提供了一种轻量级的虚拟化方案，使得应用能够在不同的环境中保持一致的运行行为。Kubernetes作为容器编排平台，提供了强大的自动化部署、扩展和管理能力，已经成为云原生应用的事实标准。',
                    difficulty: 71,
                    source: '原创',
                    tags: ['容器', 'Kubernetes']
                },
                {
                    text: '区块链技术通过密码学原理和分布式共识机制，实现了去中心化的信任体系。在区块链网络中，数据以区块的形式链接存储，每个区块都包含前一个区块的哈希值，从而保证了数据的不可篡改性。智能合约的引入使得区块链不仅能够存储数据，还能够自动执行预设的业务逻辑。',
                    difficulty: 74,
                    source: '原创',
                    tags: ['区块链', '技术']
                }
            ]
        },

        expert: {
            name: '挑战',
            description: '高难度文本，包含专业术语和复杂句式',
            difficultyRange: '76-100',
            words: [
                '区块链技术', '量子计算原理', '边缘计算架构', 'Serverless计算',
                'Kubernetes编排', 'ServiceMesh服务网格', 'GraphQL查询语言', 'WebAssembly运行时',
                '同态加密算法', '联邦学习框架', '图神经网络模型', '强化学习策略',
                '生成对抗网络', '自监督学习方法', '多模态融合技术', '知识图谱构建'
            ],
            sentences: [
                { text: '区块链技术的核心在于通过分布式账本和加密算法实现去中心化的信任机制。', difficulty: 78 },
                { text: 'Serverless架构让开发者可以专注于业务逻辑的实现，而无需关心底层基础设施的管理。', difficulty: 82 },
                { text: 'Kubernetes作为容器编排平台，已经成为云原生应用部署的事实标准。', difficulty: 80 },
                { text: 'Service Mesh通过sidecar代理的方式，为微服务间的通信提供了透明的服务治理能力。', difficulty: 85 }
            ],
            paragraphs: [
                {
                    text: '随着云计算技术的不断成熟，Serverless计算模式正在成为越来越多企业的选择。Serverless的核心思想是将基础设施的管理交给云服务商，让开发者只关注业务代码本身。这种模式具有自动扩缩容、按需付费、运维简化等优势。然而，Serverless也存在一些挑战，比如冷启动延迟、调试困难、供应商锁定等问题。在选择Serverless架构时，我们需要综合考虑这些因素。',
                    difficulty: 88,
                    source: '原创',
                    tags: ['Serverless', '云计算']
                },
                {
                    text: '微服务架构虽然带来了灵活性和可扩展性，但也增加了系统复杂性。服务间的网络通信、分布式事务、服务发现、负载均衡等问题都需要仔细考虑。Service Mesh的出现为这些问题提供了一个优雅的解决方案。通过将服务治理逻辑从应用代码中分离到基础设施层，Service Mesh使得微服务的开发和运维都变得更加简单。Istio和Linkerd是目前最流行的Service Mesh实现。',
                    difficulty: 90,
                    source: '原创',
                    tags: ['ServiceMesh', '微服务']
                },
                {
                    text: '量子计算是一种基于量子力学原理的计算模式。与传统计算机使用二进制比特不同，量子计算机使用量子比特（qubit），它可以同时处于0和1的叠加态。这种特性使得量子计算机在处理某些特定问题时具有指数级的加速优势，如大数分解、数据库搜索等。然而，量子计算机的构建面临着量子退相干、错误率高等技术挑战，目前仍处于早期发展阶段。',
                    difficulty: 92,
                    source: '原创',
                    tags: ['量子计算', '前沿技术']
                },
                {
                    text: '联邦学习是一种分布式的机器学习范式，它允许多个参与方在不共享原始数据的情况下协作训练模型。在联邦学习中，每个参与方在本地训练模型，然后将模型参数或梯度上传到中央服务器进行聚合。这种方式既保护了数据隐私，又能够利用多方数据提升模型性能。联邦学习在医疗、金融等对数据隐私要求较高的领域有着广阔的应用前景。',
                    difficulty: 89,
                    source: '原创',
                    tags: ['联邦学习', '机器学习']
                },
                {
                    text: '生成对抗网络（GAN）是一种深度学习模型，由生成器和判别器两个网络组成。生成器负责生成逼真的样本，判别器负责区分真实样本和生成样本。两个网络通过对抗训练不断提升能力，最终生成器能够产生以假乱真的样本。GAN在图像生成、风格迁移、超分辨率重建等领域取得了令人瞩目的成果，但同时也面临着训练不稳定、模式崩溃等挑战。',
                    difficulty: 91,
                    source: '原创',
                    tags: ['GAN', '深度学习']
                },
                {
                    text: '知识图谱是一种结构化的知识表示方法，它使用实体-关系-实体的三元组来描述现实世界中的事物及其关系。知识图谱的构建涉及实体识别、关系抽取、知识融合等多个技术环节。大规模知识图谱如Google Knowledge Graph、Wikidata等已经成为搜索引擎、智能问答系统的重要基础。随着深度学习技术的发展，基于神经网络的知识图谱表示学习和推理方法也取得了重要进展。',
                    difficulty: 93,
                    source: '原创',
                    tags: ['知识图谱', '人工智能']
                }
            ]
        }
    },

    // 英文词库 - 扩展版
    english: {
        beginner: {
            name: 'Beginner',
            description: 'Basic words and simple sentences',
            difficultyRange: '0-30',
            words: [
                'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had',
                'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his',
                'how', 'its', 'may', 'new', 'now', 'old', 'see', 'two', 'way', 'who'
            ],
            sentences: [
                { text: 'The quick brown fox.', difficulty: 8 },
                { text: 'Time flies when having fun.', difficulty: 12 },
                { text: 'Practice makes perfect.', difficulty: 10 },
                { text: 'Where there is a will.', difficulty: 11 },
                { text: 'Actions speak louder.', difficulty: 12 },
                { text: 'Easy come, easy go.', difficulty: 9 },
                { text: 'No pain, no gain.', difficulty: 10 },
                { text: 'See you later alligator.', difficulty: 14 },
                { text: 'After a while crocodile.', difficulty: 14 },
                { text: 'How are you today?', difficulty: 8 },
                { text: 'I love learning new things.', difficulty: 15 },
                { text: 'The sun is shining bright.', difficulty: 13 }
            ],
            paragraphs: [
                {
                    text: 'The sun was shining brightly. Birds were singing in the trees. It was a beautiful morning. I decided to take a walk in the park. The flowers were blooming and the air was fresh. This was the perfect start to my day.',
                    difficulty: 18,
                    source: 'Original',
                    tags: ['nature', 'morning']
                },
                {
                    text: 'Learning to type is an important skill. It can help you work faster and more efficiently. With regular practice, anyone can improve their typing speed. The key is to keep practicing every day. Soon you will see great improvement.',
                    difficulty: 22,
                    source: 'Original',
                    tags: ['typing', 'learning']
                },
                {
                    text: 'My cat likes to sleep all day. She is very lazy but very cute. Sometimes she plays with a ball of yarn. She purrs when I pet her. I love my cat very much.',
                    difficulty: 16,
                    source: 'Original',
                    tags: ['pets', 'animals']
                },
                {
                    text: 'Spring is my favorite season. The weather gets warm and flowers start to bloom. I enjoy going outside and feeling the sunshine. Everything looks fresh and green. It makes me feel happy and alive.',
                    difficulty: 20,
                    source: 'Original',
                    tags: ['seasons', 'nature']
                }
            ]
        },

        intermediate: {
            name: 'Intermediate',
            description: 'Common vocabulary and medium-length sentences',
            difficultyRange: '31-55',
            words: [
                'program', 'software', 'computer', 'keyboard', 'monitor', 'internet',
                'network', 'database', 'server', 'application', 'developer', 'design',
                'function', 'variable', 'constant', 'array', 'object', 'string', 'number'
            ],
            sentences: [
                { text: 'The software development process requires careful planning.', difficulty: 38 },
                { text: 'Good communication is essential for team success.', difficulty: 36 },
                { text: 'Data analysis helps us make better business decisions.', difficulty: 40 },
                { text: 'User experience design focuses on meeting user needs.', difficulty: 39 },
                { text: 'Cloud computing provides flexible and scalable resources.', difficulty: 42 },
                { text: 'Machine learning algorithms can find patterns in data.', difficulty: 45 },
                { text: 'Agile methodology allows for iterative development.', difficulty: 41 },
                { text: 'Code review improves code quality and knowledge sharing.', difficulty: 43 },
                { text: 'APIs enable different software systems to communicate.', difficulty: 44 },
                { text: 'Version control systems track changes in source code.', difficulty: 46 }
            ],
            paragraphs: [
                {
                    text: 'In today\'s digital world, programming has become an essential skill. Whether you want to build websites, mobile apps, or data analysis tools, learning to code opens up many opportunities. The best way to learn programming is by doing. Start with simple projects and gradually take on more complex challenges.',
                    difficulty: 48,
                    source: 'Original',
                    tags: ['programming', 'learning']
                },
                {
                    text: 'Modern software development is a collaborative effort. Teams of developers work together to build complex applications. They use tools like version control systems, issue trackers, and continuous integration pipelines. Communication and teamwork are just as important as technical skills.',
                    difficulty: 52,
                    source: 'Original',
                    tags: ['development', 'teamwork']
                },
                {
                    text: 'Data has become one of the most valuable assets for businesses. Companies collect and analyze data to understand their customers, optimize operations, and make strategic decisions. Data scientists and analysts play crucial roles in helping organizations leverage their data effectively.',
                    difficulty: 53,
                    source: 'Original',
                    tags: ['data', 'business']
                },
                {
                    text: 'User interface design is about creating intuitive and enjoyable experiences for users. Good UI design considers factors like visual hierarchy, consistency, and accessibility. Designers must understand user needs and behaviors to create interfaces that are both beautiful and functional.',
                    difficulty: 51,
                    source: 'Original',
                    tags: ['design', 'UI']
                }
            ]
        },

        advanced: {
            name: 'Advanced',
            description: 'Technical terms and complex sentences',
            difficultyRange: '56-75',
            words: [
                'algorithm', 'architecture', 'optimization', 'scalability', 'reliability',
                'performance', 'authentication', 'authorization', 'encryption', 'middleware',
                'microservices', 'containerization', 'orchestration', 'virtualization', 'implementation'
            ],
            sentences: [
                { text: 'Distributed systems require careful consideration of consistency and availability.', difficulty: 62 },
                { text: 'Machine learning models can be trained on large datasets to make predictions.', difficulty: 65 },
                { text: 'Container orchestration platforms like Kubernetes simplify deployment and scaling.', difficulty: 68 },
                { text: 'The microservices architecture enables independent development and deployment.', difficulty: 64 },
                { text: 'Implementing robust security measures is crucial for protecting sensitive data.', difficulty: 63 },
                { text: 'Continuous integration pipelines automate the build and testing process.', difficulty: 66 },
                { text: 'Load balancers distribute incoming traffic across multiple servers.', difficulty: 61 },
                { text: 'Caching strategies can significantly improve application performance.', difficulty: 60 }
            ],
            paragraphs: [
                {
                    text: 'Microservices architecture has gained popularity as an alternative to monolithic applications. By breaking down applications into smaller, loosely coupled services, organizations can achieve better scalability and maintainability. Each service can be developed, deployed, and scaled independently. However, this approach also introduces complexity in service communication and data management.',
                    difficulty: 72,
                    source: 'Original',
                    tags: ['microservices', 'architecture']
                },
                {
                    text: 'DevOps practices bridge the gap between development and operations teams. By automating infrastructure provisioning, deployment pipelines, and monitoring, organizations can deliver software faster and more reliably. Infrastructure as Code (IaC) and continuous deployment are key practices in modern DevOps workflows.',
                    difficulty: 74,
                    source: 'Original',
                    tags: ['DevOps', 'automation']
                },
                {
                    text: 'Cybersecurity is a critical concern in our increasingly connected world. Organizations must protect their systems and data from various threats, including malware, phishing attacks, and data breaches. Implementing defense-in-depth strategies, regular security audits, and employee training are essential components of a comprehensive security program.',
                    difficulty: 73,
                    source: 'Original',
                    tags: ['security', 'cybersecurity']
                },
                {
                    text: 'Artificial Intelligence and Machine Learning are transforming industries across the board. From recommendation systems to autonomous vehicles, AI-powered applications are becoming ubiquitous. However, developing AI systems requires careful consideration of data quality, model interpretability, and ethical implications.',
                    difficulty: 71,
                    source: 'Original',
                    tags: ['AI', 'machine learning']
                }
            ]
        },

        expert: {
            name: 'Expert',
            description: 'Complex technical content and specialized vocabulary',
            difficultyRange: '76-100',
            words: [
                'heterogeneous', 'parallelization', 'optimization', 'visualization', 'authentication',
                'computational', 'architectural', 'implementation', 'virtualization',
                'cryptocurrency', 'decentralized', 'cryptography', 'blockchain'
            ],
            sentences: [
                { text: 'Homomorphic encryption allows computation on encrypted data without decrypting it first.', difficulty: 85 },
                { text: 'Kubernetes has emerged as the de facto standard for container orchestration in production environments.', difficulty: 82 },
                { text: 'The convergence of edge computing and 5G networks enables new possibilities for real-time applications.', difficulty: 84 },
                { text: 'Federated learning frameworks enable collaborative model training while preserving data privacy.', difficulty: 88 },
                { text: 'Serverless computing abstracts infrastructure management, allowing developers to focus solely on business logic.', difficulty: 86 },
                { text: 'Quantum computing leverages quantum mechanical phenomena to perform calculations exponentially faster than classical computers.', difficulty: 90 },
                { text: 'Zero-knowledge proofs allow one party to prove to another that a statement is true without revealing any additional information.', difficulty: 92 }
            ],
            paragraphs: [
                {
                    text: 'Blockchain technology represents a paradigm shift in how we establish trust in digital transactions. By combining distributed consensus mechanisms with cryptographic hash functions, blockchains create immutable ledgers that require no central authority. Smart contracts extend this concept by enabling programmable, self-executing agreements on the blockchain. However, challenges remain in terms of scalability, energy consumption, and regulatory uncertainty.',
                    difficulty: 88,
                    source: 'Original',
                    tags: ['blockchain', 'cryptocurrency']
                },
                {
                    text: 'The field of Natural Language Processing has been revolutionized by transformer architectures and pre-trained language models. Models like GPT and BERT have demonstrated remarkable capabilities in understanding and generating human language. These models leverage attention mechanisms to capture long-range dependencies in text, enabling them to perform complex tasks like translation, summarization, and question answering with unprecedented accuracy.',
                    difficulty: 92,
                    source: 'Original',
                    tags: ['NLP', 'transformers']
                },
                {
                    text: 'Edge computing is reshaping the landscape of distributed systems by bringing computation closer to data sources. This architectural approach reduces latency, bandwidth usage, and privacy concerns associated with cloud computing. As IoT devices proliferate and real-time applications become more demanding, edge computing is becoming essential for scenarios like autonomous vehicles, industrial automation, and smart cities.',
                    difficulty: 89,
                    source: 'Original',
                    tags: ['edge computing', 'IoT']
                },
                {
                    text: 'The advent of quantum computing poses both opportunities and challenges for cryptography. While quantum algorithms like Shor\'s algorithm threaten current encryption standards, quantum cryptography offers new methods for secure communication. Post-quantum cryptography is an active research area focused on developing cryptographic systems that remain secure against attacks from both classical and quantum computers.',
                    difficulty: 94,
                    source: 'Original',
                    tags: ['quantum', 'cryptography']
                }
            ]
        }
    },

    // 获取文本的方法
    getText(mode, difficulty = 'beginner', type = 'paragraph') {
        const modeData = this[mode];
        if (!modeData) return { text: '', type: 'sentence', difficulty: 0 };

        const diffData = modeData[difficulty];
        if (!diffData) return { text: '', type: 'sentence', difficulty: 0 };

        let result;
        switch (type) {
            case 'chars':
                result = diffData.chars ? { text: diffData.chars, difficulty: 5 } : null;
                break;
            case 'words':
                if (diffData.words && diffData.words.length > 0) {
                    const wordCount = 5 + Math.floor(Math.random() * 10);
                    const selected = this.randomItems(diffData.words, wordCount);
                    const text = mode === 'chinese' ? selected.join('') : selected.join(' ');
                    result = { text, difficulty: diffData.difficultyRange ? parseInt(diffData.difficultyRange.split('-')[0]) : 30 };
                }
                break;
            case 'sentences':
                if (diffData.sentences && diffData.sentences.length > 0) {
                    const item = diffData.sentences[Math.floor(Math.random() * diffData.sentences.length)];
                    result = { text: item.text, difficulty: item.difficulty };
                }
                break;
            case 'paragraph':
            default:
                if (diffData.paragraphs && diffData.paragraphs.length > 0) {
                    const item = diffData.paragraphs[Math.floor(Math.random() * diffData.paragraphs.length)];
                    result = { 
                        text: item.text, 
                        difficulty: item.difficulty,
                        source: item.source,
                        tags: item.tags
                    };
                }
                break;
        }

        return result || { text: '', type: 'unknown', difficulty: 0 };
    },

    // 根据难度分数获取文本
    getTextByDifficulty(mode, targetDifficulty, tolerance = 10) {
        const allTexts = [];
        
        ['beginner', 'intermediate', 'advanced', 'expert'].forEach(level => {
            const data = this[mode]?.[level];
            if (data) {
                if (data.sentences) {
                    data.sentences.forEach(s => {
                        if (Math.abs(s.difficulty - targetDifficulty) <= tolerance) {
                            allTexts.push({ text: s.text, difficulty: s.difficulty, type: 'sentence' });
                        }
                    });
                }
                if (data.paragraphs) {
                    data.paragraphs.forEach(p => {
                        if (Math.abs(p.difficulty - targetDifficulty) <= tolerance) {
                            allTexts.push({ 
                                text: p.text, 
                                difficulty: p.difficulty, 
                                type: 'paragraph',
                                source: p.source,
                                tags: p.tags
                            });
                        }
                    });
                }
            }
        });

        if (allTexts.length === 0) return null;
        return allTexts[Math.floor(Math.random() * allTexts.length)];
    },

    // 获取所有可用文本
    getAllTexts(mode) {
        const texts = [];
        ['beginner', 'intermediate', 'advanced', 'expert'].forEach(level => {
            const data = this[mode]?.[level];
            if (data) {
                if (data.sentences) {
                    data.sentences.forEach(s => {
                        texts.push({
                            text: s.text,
                            difficulty: s.difficulty,
                            level,
                            type: 'sentence',
                            mode
                        });
                    });
                }
                if (data.paragraphs) {
                    data.paragraphs.forEach(p => {
                        texts.push({
                            text: p.text,
                            difficulty: p.difficulty,
                            level,
                            type: 'paragraph',
                            mode,
                            source: p.source,
                            tags: p.tags
                        });
                    });
                }
            }
        });
        return texts;
    },

    // 辅助方法
    randomItems(array, count) {
        const shuffled = [...array].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    },

    getDifficulties() {
        return ['beginner', 'intermediate', 'advanced', 'expert'];
    },

    getModes() {
        return ['chinese', 'english'];
    },

    getTypes() {
        return ['chars', 'words', 'sentences', 'paragraph'];
    }
};

// 尝试使用 DiverseTextLibrary 填充或补全每个 mode 下的四个难度等级（如果可用）
try {
    let Diverse = null;
    if (typeof require !== 'undefined') {
        try {
            Diverse = require('./diverse-text-library');
        } catch (e) {
            // ignore if not available in this environment
        }
    }

    if (!Diverse && typeof window !== 'undefined' && window.DiverseTextLibrary) {
        Diverse = window.DiverseTextLibrary;
    }

    if (Diverse && typeof Diverse.getTextsGroupedByDifficulty === 'function') {
        const groups = Diverse.getTextsGroupedByDifficulty();
        ['chinese', 'english'].forEach(mode => {
            const modeObj = EnhancedWordBank[mode];
            if (!modeObj) return;

            ['beginner', 'intermediate', 'advanced', 'expert'].forEach(level => {
                if (!modeObj[level]) {
                    modeObj[level] = {
                        name: level,
                        description: '',
                        difficultyRange: '',
                        words: [],
                        sentences: [],
                        paragraphs: []
                    };
                } else {
                    modeObj[level].sentences = modeObj[level].sentences || [];
                    modeObj[level].paragraphs = modeObj[level].paragraphs || [];
                    modeObj[level].words = modeObj[level].words || [];
                }

                // 如果段落或句子较少，从 DiverseTextLibrary 中补充（最多补充 4 段落和 6 句子）
                const src = groups[mode] && groups[mode][level] ? groups[mode][level] : [];
                const paras = src.filter(i => i.text && i.text.length > 80);
                const sents = src.filter(i => i.text && i.text.length <= 80);

                const pushUnique = (arr, items, max) => {
                    for (const it of items) {
                        if (arr.length >= max) break;
                        if (!arr.find(a => a.text === it.text)) {
                            arr.push({ text: it.text, difficulty: it.difficulty || 50, source: it.source || 'DiverseTextLibrary', tags: it.tags || [] });
                        }
                    }
                };

                if (modeObj[level].paragraphs.length < 4) pushUnique(modeObj[level].paragraphs, paras, 4);
                if (modeObj[level].sentences.length < 6) pushUnique(modeObj[level].sentences, sents, 6);
            });
        });
    }
} catch (e) {
    // 安全失败：不影响主流程
}

// 全局别名
const WordBank = EnhancedWordBank;

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EnhancedWordBank;
}
