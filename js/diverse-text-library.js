/**
 * SmartType Pro - Diverse Text Library
 * 包含文学、科技、新闻、生活、历史等多个主题
 */

const DiverseTextLibrary = {
    // 中文文本库
    chinese: {
        // 文学类
        literature: {
            category: '文学',
            items: [
                {
                    text: '春水初生，春林初盛，春风十里，不如你。愿有岁月可回首，且以深情共白头。在这个世界上，最美好的事情莫过于遇见一个懂你、爱你、愿意陪你走过一生的人。',
                    difficulty: 35,
                    tags: ['文学', '爱情', '散文']
                },
                {
                    text: '山不在高，有仙则名。水不在深，有龙则灵。斯是陋室，惟吾德馨。苔痕上阶绿，草色入帘青。谈笑有鸿儒，往来无白丁。可以调素琴，阅金经。',
                    difficulty: 55,
                    tags: ['文学', '古文', '诗词']
                },
                {
                    text: '人生如逆旅，我亦是行人。在这漫长的人生道路上，我们会遇到各种各样的人和事。有些让我们开心，有些让我们难过，但无论如何，这些都是成长的必经之路。',
                    difficulty: 42,
                    tags: ['文学', '哲理', '人生']
                },
                {
                    text: '月光如流水一般，静静地泻在这一片叶子和花上。薄薄的青雾浮起在荷塘里。叶子和花仿佛在牛乳中洗过一样；又像笼着轻纱的梦。虽然是满月，天上却有一层淡淡的云，所以不能朗照。',
                    difficulty: 58,
                    tags: ['文学', '朱自清', '散文']
                },
                {
                    text: '从明天起，做一个幸福的人。喂马，劈柴，周游世界。从明天起，关心粮食和蔬菜。我有一所房子，面朝大海，春暖花开。',
                    difficulty: 38,
                    tags: ['文学', '海子', '诗歌']
                },
                {
                    text: '我行过许多地方的桥，看过许多次数的云，喝过许多种类的酒，却只爱过一个正当最好年龄的人。我应当为自己庆幸，在茫茫人海中遇见了你，从此我的世界变得完整。',
                    difficulty: 48,
                    tags: ['文学', '沈从文', '散文']
                },
                {
                    text: '雨是最寻常的，一下就是三两天。可别恼。看，像牛毛，像花针，像细丝，密密地斜织着，人家屋顶上全笼着一层薄烟。树叶儿却绿得发亮，小草儿也青得逼你的眼。',
                    difficulty: 52,
                    tags: ['文学', '朱自清', '春']
                },
                {
                    text: '盼望着，盼望着，东风来了，春天的脚步近了。一切都像刚睡醒的样子，欣欣然张开了眼。山朗润起来了，水涨起来了，太阳的脸红起来了。',
                    difficulty: 45,
                    tags: ['文学', '朱自清', '春']
                }
            ]
        },

        // 科技类
        technology: {
            category: '科技',
            items: [
                {
                    text: '5G技术正在改变我们的生活方式。相比4G，5G网络具有更高的传输速度、更低的延迟和更大的连接容量。这为物联网、自动驾驶、远程医疗等应用提供了可能。预计到2025年，全球5G用户将达到数十亿。',
                    difficulty: 52,
                    tags: ['科技', '5G', '通信']
                },
                {
                    text: '人工智能的发展历程可以追溯到上世纪五十年代。经过几十年的起伏，深度学习技术的突破让AI迎来了新的春天。如今，从语音助手到推荐系统，从图像识别到自动驾驶，AI已经渗透到生活的方方面面。',
                    difficulty: 62,
                    tags: ['科技', '人工智能', '历史']
                },
                {
                    text: '量子计算机利用量子力学原理进行运算。与经典计算机使用比特不同，量子计算机使用量子比特，可以同时处于0和1的叠加态。这使得量子计算机在处理某些特定问题上具有潜在的优越性。',
                    difficulty: 75,
                    tags: ['科技', '量子计算', '前沿']
                },
                {
                    text: '区块链技术是一种分布式账本技术。它通过密码学方法保证数据的安全性和不可篡改性。每个区块都包含前一个区块的哈希值，形成一个链式结构。这种技术最初应用于比特币，现在已扩展到金融、供应链等多个领域。',
                    difficulty: 68,
                    tags: ['科技', '区块链', '分布式']
                },
                {
                    text: '新能源汽车正在快速发展。电动汽车以电池为动力源，具有零排放、低噪音等优点。特斯拉、比亚迪等公司在电动汽车领域取得了显著成就。随着充电基础设施的完善和电池技术的进步，电动汽车的市场份额不断提升。',
                    difficulty: 55,
                    tags: ['科技', '新能源', '汽车']
                },
                {
                    text: '虚拟现实技术通过计算机生成三维虚拟环境，让用户获得身临其境的体验。VR头显设备可以追踪用户的头部运动，实时更新画面。这项技术在游戏、教育、医疗等领域有着广泛的应用前景。',
                    difficulty: 58,
                    tags: ['科技', 'VR', '虚拟现实']
                },
                {
                    text: '云计算已经成为企业IT基础设施的重要组成部分。通过云服务，企业无需购买昂贵的硬件设备，可以根据需求灵活调整计算资源。亚马逊AWS、微软Azure和谷歌云是全球主要的云服务提供商。',
                    difficulty: 60,
                    tags: ['科技', '云计算', '基础设施']
                },
                {
                    text: '物联网将各种物理设备连接到互联网，使它们能够收集和交换数据。智能家居、智能城市和工业物联网是物联网的主要应用领域。随着5G网络的普及，物联网设备的数量预计将迎来爆发式增长。',
                    difficulty: 58,
                    tags: ['科技', '物联网', 'IOT']
                }
            ]
        },

        // 新闻类
        news: {
            category: '新闻',
            items: [
                {
                    text: '据新华社报道，我国航天事业取得新进展。神舟十八号载人飞船成功发射，三名航天员将在空间站执行为期六个月的任务。这次任务包括开展空间科学实验、技术试验以及空间站维护等工作。',
                    difficulty: 48,
                    tags: ['新闻', '航天', '科技']
                },
                {
                    text: '商务部数据显示，今年第一季度我国对外贸易保持稳定增长。出口总额同比增长8.4%，进口增长5.2%。其中，高新技术产品出口增长迅速，显示出我国产业升级的积极成效。专家预计，全年外贸将保持平稳发展态势。',
                    difficulty: 58,
                    tags: ['新闻', '经济', '贸易']
                },
                {
                    text: '教育部近日发布通知，要求各地加强中小学生作业管理。通知明确，小学一、二年级不布置书面家庭作业，三至六年级每天书面作业完成时间不超过60分钟，初中不超过90分钟。此举旨在减轻学生过重的课业负担。',
                    difficulty: 45,
                    tags: ['新闻', '教育', '政策']
                },
                {
                    text: '国家卫生健康委员会通报，当前疫情防控形势总体平稳。各地持续推进疫苗接种工作，累计接种人数超过十三亿。同时，医疗机构加强发热门诊建设，提升核酸检测能力，为应对可能的疫情变化做好准备。',
                    difficulty: 52,
                    tags: ['新闻', '健康', '疫情']
                },
                {
                    text: '国家统计局发布数据显示，前三季度国内生产总值同比增长4.8%。分季度看，一季度增长4.5%，二季度增长6.3%，三季度增长4.9%。国民经济持续恢复向好，高质量发展扎实推进。',
                    difficulty: 55,
                    tags: ['新闻', '经济', 'GDP']
                },
                {
                    text: '第19届亚洲运动会在中国杭州成功举办。来自45个国家和地区的12500多名运动员参加了40个大项、61个分项、481个小项的比赛。中国体育代表团获得201金111银71铜，位列金牌榜和奖牌榜第一。',
                    difficulty: 48,
                    tags: ['新闻', '体育', '亚运会']
                }
            ]
        },

        // 生活类
        lifestyle: {
            category: '生活',
            items: [
                {
                    text: '健康的饮食习惯对每个人都很重要。我们应该多吃蔬菜水果，适量摄入蛋白质，减少油腻和高糖食品的摄入。每天保证充足的水分，成年人建议每天喝八杯水。规律的作息和适量的运动也是保持健康的关键。',
                    difficulty: 35,
                    tags: ['生活', '健康', '饮食']
                },
                {
                    text: '收纳整理是一门学问。首先要断舍离，把不需要的物品处理掉。然后根据物品类别进行分类，常用的放在容易拿取的地方，不常用的可以收纳在高处或深处。使用透明的收纳盒可以方便查找物品。',
                    difficulty: 42,
                    tags: ['生活', '收纳', '整理']
                },
                {
                    text: '旅行是最好的放松方式之一。提前做好攻略，了解目的地的天气、交通和景点信息。预订住宿时要考虑位置和性价比。旅行中要注意安全，保管好贵重物品。带上相机记录下美好的瞬间，这些回忆会成为一生的财富。',
                    difficulty: 40,
                    tags: ['生活', '旅行', '攻略']
                },
                {
                    text: '养花种草是一种很好的爱好。不同植物有不同的养护需求，有的喜阳，有的耐阴，有的喜湿，有的耐旱。了解植物的特性，给予适当的光照、水分和肥料，就能看到它们茁壮成长。看着绿植生长，心情也会变得愉悦。',
                    difficulty: 48,
                    tags: ['生活', '园艺', '植物']
                },
                {
                    text: '阅读是一种美好的生活方式。每天抽出半小时来读书，可以开拓视野，丰富知识，放松心情。无论是纸质书还是电子书，重要的是保持阅读的习惯。选择感兴趣的书籍，让阅读成为一种享受。',
                    difficulty: 38,
                    tags: ['生活', '阅读', '习惯']
                },
                {
                    text: '做饭是一项实用的生活技能。学会几道家常菜，不仅可以保证饮食健康，还能在周末招待朋友。从简单的炒菜、煮汤开始，慢慢积累经验。网上有很多美食教程可以参考。',
                    difficulty: 36,
                    tags: ['生活', '烹饪', '技能']
                }
            ]
        },

        // 历史类
        history: {
            category: '历史',
            items: [
                {
                    text: '秦始皇统一六国后，建立了中国历史上第一个中央集权的封建王朝。他推行郡县制，统一文字、货币和度量衡，修筑长城抵御北方游牧民族。虽然秦朝只存在了短短十五年，但秦始皇确立的政治制度影响了中国两千多年。',
                    difficulty: 55,
                    tags: ['历史', '秦朝', '秦始皇']
                },
                {
                    text: '丝绸之路是古代连接东西方的贸易通道。它始于长安，经河西走廊到达西域，再延伸至中亚、西亚乃至欧洲。通过丝绸之路，中国的丝绸、瓷器、茶叶传到西方，西域的葡萄、苜蓿、良马也传入中国。这条道路促进了东西方文明的交流。',
                    difficulty: 58,
                    tags: ['历史', '丝绸之路', '贸易']
                },
                {
                    text: '唐朝是中国历史上最为强盛的时期之一。贞观之治、开元盛世，政治清明，经济繁荣，文化昌盛。唐诗更是中国文学史上的巅峰，李白、杜甫、白居易等诗人留下了无数脍炙人口的诗篇。唐朝的开放包容也吸引了大量外国人来华。',
                    difficulty: 60,
                    tags: ['历史', '唐朝', '文化']
                },
                {
                    text: '郑和七下西洋是中国航海史上的壮举。从1405年到1433年，郑和率领庞大的船队七次远航，到达了东南亚、南亚、中东乃至东非的三十多个国家和地区。这不仅展示了中国强大的航海能力，也促进了中国与海外各国的友好交往。',
                    difficulty: 62,
                    tags: ['历史', '明朝', '航海']
                },
                {
                    text: '四大发明是中国古代劳动人民的重要创造，包括造纸术、指南针、火药和印刷术。这些发明对中国乃至世界文明的发展都产生了深远影响。造纸术和印刷术推动了知识的传播，指南针促进了航海事业的发展，火药改变了战争形态。',
                    difficulty: 52,
                    tags: ['历史', '四大发明', '科技']
                },
                {
                    text: '长城是中国古代的军事防御工程，也是世界七大奇迹之一。它始建于春秋战国时期，秦朝统一后将各国长城连接起来，后世不断修缮扩建。长城东起山海关，西至嘉峪关，总长度超过两万公里，是人类历史上最宏大的建筑工程之一。',
                    difficulty: 58,
                    tags: ['历史', '长城', '建筑']
                }
            ]
        },

        // 商业类
        business: {
            category: '商业',
            items: [
                {
                    text: '数字化转型是企业发展的必然趋势。通过互联网、大数据、人工智能等技术，企业可以优化业务流程，提升运营效率，改善客户体验。传统零售业向线上线下融合的新零售模式转变，制造业向智能制造升级，都是数字化转型的典型案例。',
                    difficulty: 62,
                    tags: ['商业', '数字化', '转型']
                },
                {
                    text: '品牌建设是一个长期的过程。良好的品牌形象需要产品质量、服务水平、企业文化等多方面的支撑。企业要明确品牌定位，了解目标客户的需求，通过持续的品牌传播建立认知。同时，每一次客户互动都是品牌建设的机会。',
                    difficulty: 55,
                    tags: ['商业', '品牌', '营销']
                },
                {
                    text: '创业公司面临着各种挑战。资金、人才、市场都是初创企业需要解决的问题。找到产品市场契合点是创业成功的关键。同时，创业者需要具备坚韧的意志和快速学习的能力，在失败中总结经验，不断调整方向。',
                    difficulty: 52,
                    tags: ['商业', '创业', '管理']
                },
                {
                    text: '电子商务改变了传统的商业模式。通过网络平台，商家可以直接面向消费者销售商品，减少了中间环节。阿里巴巴、京东等电商平台已经成为人们日常购物的重要渠道。直播带货、社交电商等新形态也在快速发展。',
                    difficulty: 50,
                    tags: ['商业', '电商', '零售']
                },
                {
                    text: '用户体验是产品成功的关键因素。优秀的产品不仅要功能完善，还要易于使用，让用户感到愉悦。设计师需要深入了解用户需求，通过用户研究、原型设计和可用性测试不断优化产品。好的用户体验可以提高用户满意度和忠诚度。',
                    difficulty: 58,
                    tags: ['商业', 'UX', '设计']
                }
            ]
        },

        // 自然类
        nature: {
            category: '自然',
            items: [
                {
                    text: '大熊猫是中国特有的珍稀动物，主要生活在四川、陕西和甘肃的山区。它们以竹子为食，每天需要花费大量时间进食。大熊猫性格温顺，外形可爱，被誉为中国的国宝，也是世界自然基金会的标志。',
                    difficulty: 42,
                    tags: ['自然', '动物', '大熊猫']
                },
                {
                    text: '极光是一种绚丽多彩的自然现象，主要出现在地球的两极地区。当太阳风中的带电粒子进入地球磁场，与大气层中的气体分子碰撞，就会发出不同颜色的光芒。绿色和红色是最常见的极光颜色。',
                    difficulty: 58,
                    tags: ['自然', '极光', '天文']
                },
                {
                    text: '亚马逊雨林是世界上最大的热带雨林，被称为地球之肺。这里生活着数以万计的动植物物种，许多还未被人类发现。雨林对调节全球气候起着重要作用，吸收大量二氧化碳，释放氧气。然而，森林砍伐和气候变化正威胁着这片宝贵的生态系统。',
                    difficulty: 65,
                    tags: ['自然', '雨林', '环境']
                },
                {
                    text: '四季更替是地球公转造成的自然现象。春天万物复苏，夏天炎热多雨，秋天硕果累累，冬天白雪皑皑。不同地区的气候特点不同，有的四季分明，有的终年炎热，有的则常年寒冷。这些差异造就了地球上丰富多样的生态环境。',
                    difficulty: 48,
                    tags: ['自然', '四季', '气候']
                },
                {
                    text: '海洋覆盖了地球表面的71%，是生命的摇篮。海洋中生活着无数生物，从微小的浮游生物到巨大的蓝鲸。海洋还调节着全球气候，吸收大量的热量和二氧化碳。保护海洋环境对于维护地球生态平衡至关重要。',
                    difficulty: 52,
                    tags: ['自然', '海洋', '生态']
                }
            ]
        }
    },

    // 英文文本库
    english: {
        // 文学类
        literature: {
            category: 'Literature',
            items: [
                {
                    text: 'To be, or not to be, that is the question: Whether it is nobler in the mind to suffer the slings and arrows of outrageous fortune, or to take arms against a sea of troubles, and by opposing end them.',
                    difficulty: 68,
                    tags: ['literature', 'shakespeare', 'classic']
                },
                {
                    text: 'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity.',
                    difficulty: 62,
                    tags: ['literature', 'dickens', 'classic']
                },
                {
                    text: 'All happy families are alike; each unhappy family is unhappy in its own way. Everything was in confusion in the Oblonskys house. The wife had discovered that the husband was carrying on an intrigue with a French girl.',
                    difficulty: 58,
                    tags: ['literature', 'tolstoy', 'novel']
                },
                {
                    text: 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood.',
                    difficulty: 65,
                    tags: ['literature', 'austen', 'classic']
                },
                {
                    text: 'The sun did not shine. It was too wet to play. So we sat in the house all that cold, cold, wet day. I sat there with Sally. We sat there, we two. And I said, how I wish we had something to do.',
                    difficulty: 32,
                    tags: ['literature', 'children', 'dr-seuss']
                },
                {
                    text: 'In my younger and more vulnerable years my father gave me some advice that I have been turning over in my mind ever since. Whenever you feel like criticizing any one, he told me, just remember that all the people in this world have not had the advantages that you have had.',
                    difficulty: 58,
                    tags: ['literature', 'fitzgerald', 'gatsby']
                },
                {
                    text: 'Call me Ishmael. Some years ago, never mind how long precisely, having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world.',
                    difficulty: 55,
                    tags: ['literature', 'melville', 'moby-dick']
                },
                {
                    text: 'It was a bright cold day in April, and the clocks were striking thirteen. Winston Smith, his chin nuzzled into his breast in an effort to escape the vile wind, slipped quickly through the glass doors of Victory Mansions.',
                    difficulty: 60,
                    tags: ['literature', 'orwell', 'dystopian']
                }
            ]
        },

        // 科技类
        technology: {
            category: 'Technology',
            items: [
                {
                    text: 'Artificial intelligence has made remarkable progress in recent years. Machine learning algorithms can now recognize speech, translate languages, and even drive cars. These advances are transforming industries from healthcare to finance.',
                    difficulty: 58,
                    tags: ['technology', 'AI', 'innovation']
                },
                {
                    text: 'The Internet of Things connects everyday objects to the internet, allowing them to send and receive data. Smart homes, wearable devices, and industrial sensors are all part of this growing network. By 2030, experts predict there will be over 50 billion connected devices worldwide.',
                    difficulty: 62,
                    tags: ['technology', 'IoT', 'connectivity']
                },
                {
                    text: 'Quantum computing represents a fundamental shift in how we process information. Unlike classical computers that use bits, quantum computers use qubits that can exist in multiple states simultaneously. This allows them to solve certain problems exponentially faster than traditional computers.',
                    difficulty: 75,
                    tags: ['technology', 'quantum', 'computing']
                },
                {
                    text: 'Cloud computing has revolutionized how businesses manage their IT infrastructure. Instead of maintaining expensive hardware, companies can rent computing resources on demand. This flexibility allows organizations to scale quickly and only pay for what they use.',
                    difficulty: 60,
                    tags: ['technology', 'cloud', 'business']
                },
                {
                    text: 'Cybersecurity has become increasingly important as more of our lives move online. Hackers target personal data, financial information, and critical infrastructure. Strong passwords, two-factor authentication, and regular software updates are essential for staying safe.',
                    difficulty: 62,
                    tags: ['technology', 'security', 'privacy']
                },
                {
                    text: 'Renewable energy sources like solar and wind are becoming more affordable and efficient. Many countries are investing heavily in clean energy to combat climate change. By 2050, renewables could provide the majority of global electricity needs.',
                    difficulty: 58,
                    tags: ['technology', 'energy', 'environment']
                }
            ]
        },

        // 新闻类
        news: {
            category: 'News',
            items: [
                {
                    text: 'Scientists have announced a major breakthrough in cancer research. A new treatment has shown promising results in clinical trials, successfully eliminating tumors in 80 percent of patients. The medical community is cautiously optimistic about the potential of this therapy.',
                    difficulty: 62,
                    tags: ['news', 'health', 'science']
                },
                {
                    text: 'The global economy continues to recover from the pandemic. Unemployment rates have fallen to pre-crisis levels in most developed countries. However, inflation remains a concern for policymakers and consumers alike.',
                    difficulty: 58,
                    tags: ['news', 'economy', 'global']
                },
                {
                    text: 'A new study reveals that regular exercise can significantly reduce the risk of mental health disorders. Researchers followed ten thousand participants over five years and found that those who exercised at least three times per week were 40 percent less likely to develop depression.',
                    difficulty: 60,
                    tags: ['news', 'health', 'research']
                },
                {
                    text: 'Space exploration achieved another milestone today as a private company successfully launched its first crewed mission to the International Space Station. This marks a new era in space travel, with commercial companies taking on roles traditionally filled by government agencies.',
                    difficulty: 62,
                    tags: ['news', 'space', 'exploration']
                }
            ]
        },

        // 生活类
        lifestyle: {
            category: 'Lifestyle',
            items: [
                {
                    text: 'Developing good habits is the key to personal growth. Start small by making tiny changes to your daily routine. Whether it is reading for ten minutes each morning or taking a short walk after dinner, consistency matters more than intensity.',
                    difficulty: 48,
                    tags: ['lifestyle', 'habits', 'productivity']
                },
                {
                    text: 'Cooking at home is not only healthier but also more economical than eating out. Start with simple recipes and gradually build your skills. With practice, you will be able to prepare delicious meals for yourself and your family.',
                    difficulty: 45,
                    tags: ['lifestyle', 'cooking', 'health']
                },
                {
                    text: 'Travel broadens the mind and exposes us to new cultures and perspectives. Planning a trip requires research and preparation, but the experiences gained are invaluable. Remember to travel responsibly and respect local customs and environments.',
                    difficulty: 52,
                    tags: ['lifestyle', 'travel', 'culture']
                },
                {
                    text: 'Mindfulness meditation has gained popularity as a way to reduce stress and improve mental clarity. Even five minutes of daily practice can make a difference. Find a quiet space, focus on your breath, and let your thoughts pass without judgment.',
                    difficulty: 55,
                    tags: ['lifestyle', 'meditation', 'wellness']
                },
                {
                    text: 'Gardening is a rewarding hobby that connects us with nature. Whether you have a large backyard or a small balcony, you can grow herbs, vegetables, or flowers. Watching plants grow from seeds to maturity brings a sense of accomplishment.',
                    difficulty: 48,
                    tags: ['lifestyle', 'gardening', 'nature']
                }
            ]
        },

        // 历史类
        history: {
            category: 'History',
            items: [
                {
                    text: 'The Industrial Revolution transformed society from agricultural to industrial. Beginning in Britain in the late 18th century, it brought mechanization, factory systems, and urbanization. While it increased productivity, it also created new social challenges.',
                    difficulty: 65,
                    tags: ['history', 'industrial', 'revolution']
                },
                {
                    text: 'Ancient Egypt was one of the earliest civilizations in human history. The Egyptians built magnificent pyramids, developed hieroglyphic writing, and made significant advances in mathematics and medicine. Their culture influenced later Mediterranean civilizations.',
                    difficulty: 58,
                    tags: ['history', 'egypt', 'ancient']
                },
                {
                    text: 'The Renaissance was a period of cultural rebirth in Europe, spanning roughly the 14th to 17th centuries. It saw remarkable achievements in art, literature, science, and philosophy. Figures like Leonardo da Vinci and Michelangelo exemplified this era of creativity.',
                    difficulty: 62,
                    tags: ['history', 'renaissance', 'europe']
                },
                {
                    text: 'The Apollo 11 mission marked humanitys first steps on another celestial body. On July 20, 1969, Neil Armstrong and Buzz Aldrin landed on the moon while millions watched on television. Armstrongs words, That is one small step for man, one giant leap for mankind, remain iconic.',
                    difficulty: 60,
                    tags: ['history', 'space', 'apollo']
                },
                {
                    text: 'The printing press, invented by Johannes Gutenberg in the 15th century, revolutionized the spread of information. Books became more accessible and affordable, literacy rates increased, and knowledge could be shared across borders. This invention laid the groundwork for the modern information age.',
                    difficulty: 62,
                    tags: ['history', 'invention', 'printing']
                }
            ]
        },

        // 商业类
        business: {
            category: 'Business',
            items: [
                {
                    text: 'Effective leadership requires both vision and empathy. Great leaders inspire their teams while also understanding individual needs. They create environments where people feel valued and motivated to do their best work.',
                    difficulty: 55,
                    tags: ['business', 'leadership', 'management']
                },
                {
                    text: 'Market research is essential before launching any new product. Understanding customer needs, analyzing competitors, and identifying market trends can mean the difference between success and failure. Never assume you know what customers want without asking them.',
                    difficulty: 58,
                    tags: ['business', 'marketing', 'research']
                },
                {
                    text: 'Remote work has become increasingly common in the modern workplace. While it offers flexibility and reduces commute time, it also requires discipline and effective communication. Successful remote teams establish clear expectations and maintain regular contact.',
                    difficulty: 55,
                    tags: ['business', 'remote', 'work']
                },
                {
                    text: 'Financial literacy is crucial for personal and professional success. Understanding concepts like budgeting, investing, and compound interest helps individuals make informed decisions. Schools are increasingly recognizing the importance of teaching these skills.',
                    difficulty: 60,
                    tags: ['business', 'finance', 'education']
                },
                {
                    text: 'Customer service can make or break a business. In an age of social media, one negative experience can reach thousands of potential customers. Companies that prioritize customer satisfaction build loyalty and benefit from positive word-of-mouth.',
                    difficulty: 52,
                    tags: ['business', 'service', 'customers']
                }
            ]
        },

        // 自然类
        nature: {
            category: 'Nature',
            items: [
                {
                    text: 'Coral reefs are among the most biodiverse ecosystems on Earth. Often called the rainforests of the sea, they support thousands of species. Unfortunately, climate change and pollution threaten these delicate habitats.',
                    difficulty: 58,
                    tags: ['nature', 'ocean', 'conservation']
                },
                {
                    text: 'The Grand Canyon is one of natures most impressive creations. Carved by the Colorado River over millions of years, it stretches 277 miles long and over a mile deep. Its layered rock formations reveal Earths geological history.',
                    difficulty: 55,
                    tags: ['nature', 'geography', 'usa']
                },
                {
                    text: 'Honeybees play a vital role in pollinating crops and wild plants. Without them, many foods we take for granted would become scarce. Colony collapse disorder has reduced bee populations, raising concerns about food security.',
                    difficulty: 60,
                    tags: ['nature', 'bees', 'environment']
                },
                {
                    text: 'The Northern Lights, or Aurora Borealis, create spectacular displays in polar regions. These dancing lights result from charged particles from the sun interacting with Earths magnetic field. Green is the most common color, though red and purple also appear.',
                    difficulty: 62,
                    tags: ['nature', 'aurora', 'science']
                },
                {
                    text: 'Climate change is altering ecosystems worldwide. Rising temperatures affect migration patterns, growing seasons, and species distributions. Scientists warn that without significant action, we may face irreversible environmental damage.',
                    difficulty: 65,
                    tags: ['nature', 'climate', 'environment']
                }
            ]
        }
    },

    // 统计信息
    getStats() {
        const stats = {
            chinese: { total: 0, categories: {} },
            english: { total: 0, categories: {} }
        };

        for (const [lang, categories] of Object.entries(this)) {
            if (lang === 'getStats' || lang === 'getAllTexts') continue;
            
            for (const [category, data] of Object.entries(categories)) {
                if (!data.items) continue;
                
                const count = data.items.length;
                stats[lang].total += count;
                stats[lang].categories[category] = {
                    count,
                    category: data.category,
                    avgDifficulty: Math.round(
                        data.items.reduce((sum, item) => sum + item.difficulty, 0) / count
                    )
                };
            }
        }

        return stats;
    },

    // 获取所有文本（用于批量导入）
    getAllTextsForImport() {
        const texts = [];
        
        for (const [mode, categories] of Object.entries(this)) {
            if (mode === 'getStats' || mode === 'getAllTextsForImport') continue;
            
            for (const [category, data] of Object.entries(categories)) {
                if (!data.items) continue;
                
                data.items.forEach(item => {
                    texts.push({
                        mode,
                        type: 'paragraph',
                        text: item.text,
                        difficultyScore: item.difficulty,
                        length: item.text.length,
                        source: 'DiverseTextLibrary',
                        tags: [...item.tags, data.category],
                        category: data.category
                    });
                });
            }
        }
        
        return texts;
    }
    ,

    // 按 mode (chinese/english) 和难度等级分组文本（beginner, intermediate, advanced, expert）
    // 返回结构: { chinese: { beginner: [...], intermediate: [...], advanced: [...], expert: [...] }, english: { ... } }
    getTextsGroupedByDifficulty() {
        const groups = {
            chinese: { beginner: [], intermediate: [], advanced: [], expert: [] },
            english: { beginner: [], intermediate: [], advanced: [], expert: [] }
        };

        const mapDifficulty = score => {
            if (score <= 30) return 'beginner';
            if (score <= 55) return 'intermediate';
            if (score <= 75) return 'advanced';
            return 'expert';
        };

        for (const mode of ['chinese', 'english']) {
            const categories = this[mode] || {};
            for (const [catKey, catData] of Object.entries(categories)) {
                if (!catData.items) continue;
                for (const item of catData.items) {
                    const score = typeof item.difficulty === 'number' ? item.difficulty : 50;
                    const level = mapDifficulty(score);
                    groups[mode][level].push(Object.assign({ category: catData.category }, item));
                }
            }
        }

        return groups;
    }
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DiverseTextLibrary;
}
