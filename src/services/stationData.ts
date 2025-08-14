// ====== GeoServer 发布的 3 个不同粒度聚类的 TMS 矢量瓦片图层 ======
// 注意：
// 1. 这三个图层都需要在 GeoServer 中提前发布（EPSG:900913）
// 2. 第三个图层 (stations_View_12) 必须保证聚类点数为 1，因为点击弹窗功能依赖它，记录点数的字段名建议是：points_in_cluster
// 3. 命名规则可参考 service/stationData.ts，若改名需同步修改这里

export interface layerConfig {
  min: number,
  max: number,
  tmsSource: string,
  sourceId: string,
  tmsLayerName: string
}
export function useStationData() {
  const tmsStationsView_9 = 'http://localhost:5173/geoserver/gwc/service/tms/1.0.0/ytt%3Astations_View@EPSG%3A900913@pbf/{z}/{x}/{y}.pbf'
  const tmsStationsView_10 = 'http://localhost:5173/geoserver/gwc/service/tms/1.0.0/ytt%3Astations_View_10@EPSG%3A900913@pbf/{z}/{x}/{y}.pbf'
  const tmsStationsView_12 = 'http://localhost:5173/geoserver/gwc/service/tms/1.0.0/ytt%3Astations_View_12@EPSG%3A900913@pbf/{z}/{x}/{y}.pbf'

  // 定义不同 zoom 范围对应加载的 TMS 图层
  //min 和 max 显示该图层的最小和最大zoom，在useLayerByZoom的changeLayer方法中用到
  const layerConfig: layerConfig[] = [
    { min: 0, max: 10, tmsSource: tmsStationsView_9, sourceId: 'tmsStationsView_9', tmsLayerName: 'stations_View' },
    { min: 10, max: 12, tmsSource: tmsStationsView_10, sourceId: 'tmsStationsView_10', tmsLayerName: 'stations_View_10' },
    { min: 12, max: 17, tmsSource: tmsStationsView_12, sourceId: 'tmsStationsView_12', tmsLayerName: 'stations_View_12' },
  ]
  return layerConfig
} 