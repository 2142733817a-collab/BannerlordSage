---
name: bannerlord-map-creation
description: Create or edit Mount & Blade II Bannerlord maps and scenes with BannerlordSage, and maintain the user's map-making lessons. Use for terrain, scene layout, map mods, or learning and correcting the user's map workflow.
---

# 骑砍 2 地图制作

按用户的目标制作地图或场景，并持续学习用户讲授的方法。先弄清目标是战斗场景、城镇、战役地图还是其他类型，以及已有的 Mod、场景和可用素材；缺少的信息能从本地上下文确定时先查证，不要虚构路径或能力。

## 持续学习

- 将对话中有复用价值的地图制作方法、步骤、参数、适用条件和修正提炼成可执行的技能内容，更新本文件；专题内容较多时可写入按需引用的参考资料。不要把聊天原话或对话流水当作技能。
- 每当用户讲完一个有用的知识点或阶段，及时将其整理进技能。若收到即将进行上下文压缩的提示，先检查并补充尚未写入的制图知识。自动压缩未必会提前通知，不要将唯一的保存动作留到压缩前。
- 区分用户讲授的经验、项目当前实际支持的操作和实际验证结果；未验证的内容应标明，有冲突时查证并根据用户的纠正更新。不要记录凭据、私密会话文件或游戏资产。

## 用户教授的地图制作方法

<!-- BEGIN USER-TAUGHT MAP KNOWLEDGE -->
<!-- END USER-TAUGHT MAP KNOWLEDGE -->

## 使用 BannerlordSage 编辑器

1. 先调用 `bannerlord_editor_status` 检查桥接、版本和当前场景。除状态工具外，编辑器工具需要 `bun run start:bannerlord:full` 对应的完整 MCP 工具集。配置、场景准备和实际能力以项目的 `tools/editor-probe/README.md`、`src/tools/bannerlord-editor.ts` 和工具返回为准。
2. 使用用户真实的本地游戏安装、Mod 和场景；可通过可选的绝对路径 `sessionPath` 或 `BANNERSAGE_EDITOR_PROBE_SESSION` 指定本地桥接会话。会话包含本地凭据，不要打印或提交。当前桥接对游戏及 Modding Kit 版本有校验，检查状态再操作。
3. 按目标选用已有接口：检查或创建地图 Mod，必要时通过 `bannerlord_editor_save_scene_as` 保存到用户模块；使用 `bannerlord_editor_terrain_info` 检查地形，再按需生成平坦地形、导入高度图或配置植被；使用 `bannerlord_editor_prefab_info` 和 `bannerlord_editor_entities` 检查资源与已有布局，再用 `bannerlord_editor_apply_layout` 放置或更新物件。工具参数与限制以实际工具定义为准。
4. 布局、地形生成、高度图导入和植被调整会先改变编辑器内存；需要持久化时调用 `bannerlord_editor_save_scene`。用 `bannerlord_editor_capture` 检查当前视图，并根据任务做必要的实际场景验证。

## 已知边界

- 编辑器桥接是实验性功能，正常工具不会自动打开、替换、重载或关闭场景。不能从布局或截图成功推断场景已经可玩，也不能把尚未验证的地形绘制、任务、导航或航行描述为已支持。
- 单次布局最多 64 个受管理的预制体根对象；更新时保持稳定 ID。地形生成拒绝已有地形。地表材质替换和地形移除要求编辑器停止，并有备份与其他限制，操作前查阅项目说明。
- 写入失败、超时或部分执行后，先检查工具返回、现场状态及可能的部分结果，不要自动重试。确需重新操作时，根据实际状态决定下一步。
