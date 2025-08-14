# Mapbox 瓦片图层聚类可视化示例

## 简介
本项目基于 **Vue 3 + Mapbox GL JS** 实现地铁站点聚类渲染与点击弹窗功能。  
数据由 **GeoServer 发布的 TMS 矢量瓦片图层** 提供，支持多缩放级别切换聚类效果。

## 功能
- 不同缩放级别加载不同粒度的聚类图层
- 鼠标悬停放大与高亮
- 点击单个站点显示详细信息弹窗
- 圆圈颜色与半径基于属性动态变化

### **演示**

![](./docs/demo.gif)

![](./docs/screenshot_zoom-9.png)

![screenshot_zoom-10](./docs/screenshot_zoom-10.png)

![screenshot_zoom-12](./docs/screenshot_zoom-12.png)

---

## 数据准备流程

### 1. 数据导入到 PostGIS
项目文件夹public/data中已有 `stations.geojson` 数据文件，可使用 `ogr2ogr` 导入到 PostGIS 数据库：
```bash
ogr2ogr -f "PostgreSQL" PG:"dbname=xxx user=xxx password=xxx host=localhost" stations.geojson -nln stations_us
```
- `stations_us` 是目标表名，可自定义
- 数据表必须包含以下字段：
  - `geom`（几何类型 POINT）
  - `first_line`（线路分类字段）
  - `title`（站点名称）
  - `address`（站点地址）
  - `url`（相关链接）
- 注意：数据导入可用osgeo4w，需要先下载软件才能用org2org

---

### 2. PostGIS 中调试聚类 SQL
聚类依赖 `ST_ClusterDBSCAN` 函数，可以先在 PostGIS 中执行并调试 SQL，确认聚类效果和参数。  
以下 SQL 示例根据当前缩放级别计算聚类半径并聚合点位（也可用于线、面数据）：

```sql
WITH params AS (
  SELECT 
    12::int AS zoom,          -- 当前缩放级别（根据实际需求修改）
    0.00007 AS radius_pixels  -- 像素半径（例如 5 像素）
),
eps_calc AS (
  SELECT
    (SELECT radius_pixels FROM params) * (156543.03392 / (2 ^ zoom)) AS eps
  FROM params
),
clustered AS (
  SELECT
    geom,
    first_line,
    ST_ClusterDBSCAN(geom, eps := (SELECT eps FROM eps_calc), minpoints := 1) 
      OVER (PARTITION BY first_line) AS cluster_id
  FROM stations_us
)
SELECT
  c.first_line,
  cluster_id,
  COUNT(*) AS points_in_cluster,
  ST_Centroid(ST_Collect(geom)) AS cluster_center,
  -- 下面这三个只有聚类中点个数为1的时候加上 因为弹窗内容需要这些数据s.title, s.address, s.url
  -- s.title,
  -- s.address,
  -- s.url
FROM clustered AS c
-- 只有聚类中点个数为1的时候需要Join连接字段信息
-- JOIN stations_us s USING(geom)
WHERE cluster_id IS NOT NULL
GROUP BY c.first_line, cluster_id -- 后面这三个只有聚类中点个数为1的时候加上 因为弹窗内容需要这些数据s.title, s.address, s.url
ORDER BY first_line, cluster_id
```
**说明：**
- `zoom` 和 `radius_pixels` 决定聚类密度，可根据缩放级别调整
- `points_in_cluster` 用于前端渲染时区分单个点或聚类点
- 聚类结果的中心点使用 `ST_Centroid` 计算

---

### 3. GeoServer 发布聚类结果为 SQL View
1. 在 GeoServer 中添加 PostGIS 数据存储  
2. 创建 **SQL View**，粘贴上面调试成功的 SQL  
3. 为不同缩放级别分别创建对应 SQL View（例如 zoom=9、zoom=10、zoom=12）  
4. 发布为 **TMS 矢量瓦片**（EPSG:900913 坐标系）  
5. 图层命名建议（默认前端配置）：
   - `stations_View`（zoom 0~9）
   - `stations_View_10`（zoom 9~12）
   - `stations_View_12`（zoom 12~17，必须保证 points_in_cluster = 1，用于点击弹窗）

---

## 前端配置说明

### 关键代码片段（initMapbox.vue）
```ts
const tmsArr = [
  { min: 0,  max: 10, tmsSource: '.../stations_View/{z}/{x}/{y}.pbf',    sourceId: 'tmsStationsView',    tmsLayerName: 'stations_View' },
  { min: 10, max: 12, tmsSource: '.../stations_View_10/{z}/{x}/{y}.pbf', sourceId: 'tmsStationsView_10', tmsLayerName: 'stations_View_10' },
  { min: 12, max: 17, tmsSource: '.../stations_View_12/{z}/{x}/{y}.pbf', sourceId: 'tmsStationsView_12', tmsLayerName: 'stations_View_12' } // 点击弹窗依赖
]
```
**注意：**
- 如果改了 GeoServer 图层名，需要同步修改这里
- 第三个图层 `stations_View_12` 必须存在，否则点击功能无法工作
- 属性字段必须包含：
  - `points_in_cluster`
  - `first_line`
  - `title`
  - `address`
  - `url`

---

## 项目运行
```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

---

## 依赖
- Vue 3
- Mapbox GL JS
- Lodash
- Axios

---

## 开发提示
- 在 `MapMapbox.vue` 中设置自己的 **Mapbox Access Token**
- 确保 GeoServer 的 TMS 服务可通过浏览器访问
- SQL View 可随时调整聚类算法参数，以适配不同数据密度
