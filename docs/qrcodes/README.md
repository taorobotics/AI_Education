# README 二维码

简体中文、繁體中文、English 和日本語共用这四张图。当前均为占位插图，无法扫码。

| 文件 | 用途 |
| --- | --- |
| [wechat.png](wechat.png) | 加个人微信 |
| [wechat-official.png](wechat-official.png) | 关注微信公众号 |
| [wechat-pay.png](wechat-pay.png) | 微信打赏 |
| [alipay.png](alipay.png) | 支付宝打赏 |

## 换图

1. 用准备公开的 PNG 覆盖对应文件。保留二维码四周的空白，避免拉伸或裁剪。
2. 用手机扫码，确认添加的联系人、关注的公众号或显示的收款人正确。
3. 在根目录和 `i18n/` 的四份 README 中，删掉该图片下方的 `<sub>` 待上传提示，保留其他占位图的提示。
4. 运行 `python tools/check_readmes.py` 检查四份文档的图片路径和目录链接。
