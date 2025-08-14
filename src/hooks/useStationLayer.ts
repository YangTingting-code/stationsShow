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
    addLayer(layerConfig[1].sourceId,
      layerConfig[1].tmsSource,
      layerConfig[1].tmsLayerName)
  }

  function bind() {
    //加载默认图层 zoom为10级
    addDefaultLayer()
    bindZoom()
    bindIn(layerConfig[2].sourceId, layerConfig[2].tmsLayerName)
  }
  function unbind() {
    unbindZoom()
    unbindIn(layerConfig[2].sourceId, layerConfig[2].tmsLayerName)
  }

  return { bind, unbind }
}