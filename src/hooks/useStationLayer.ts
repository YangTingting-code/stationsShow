// import debounce from 'lodash'
import { useStationData } from '../services/stationData'
import { useClusterLayer } from '../utils/clusterLayer'
import { useLayerByZoom } from './useLayerByZoom'
import { useMapInteraction } from './useMapInteraction'

export function useStationLayer(map: mapboxgl.Map) {

  const layerConfig = useStationData()
  const { addLayer } = useClusterLayer(map)
  //监听zoom变化
  const { bindZoom, unbindZoom } = useLayerByZoom(map)
  //监听鼠标事件-要素状态改变
  const { bindIn, unbindIn } = useMapInteraction(map)
  //初始化地图准备
  function addDefaultLayer() {
    // 默认先加载第一个粒度的聚类，zoom为10的
    addLayer(layerConfig[1].sourceId,
      layerConfig[1].tmsSource,
      layerConfig[1].tmsLayerName)
  }

  function bind() {
    //加载默认图层 zoom为10级 
    addDefaultLayer()
    bindZoom()
    // ====== 鼠标悬停与点击弹窗 ======
    // 悬停效果只在第三个图层（点数 = 1）生效
    // 点击弹出信息（依赖 stations_View_12）
    bindIn(layerConfig[2].sourceId, layerConfig[2].tmsLayerName)
  }
  function unbind() {
    unbindZoom()
    unbindIn(layerConfig[2].sourceId, layerConfig[2].tmsLayerName)
  }

  return { bind, unbind }
}