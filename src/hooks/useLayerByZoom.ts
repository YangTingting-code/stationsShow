import { useClusterLayer } from '../utils/clusterLayer'
import { useStationData } from '../services/stationData'
import { debounce } from 'lodash'

export function useLayerByZoom(map: mapboxgl.Map) {

  const { addLayer } = useClusterLayer(map)
  const tmsArr = useStationData()
  //标记当前的索引号 如果第一次进changeLayer函数索引号是1 因为默认先加载的是tms[1]的 不要误移除了
  let currentIndex = 1
  //zoom变化逻辑
  function changeLayer() {
    const zoom = map.getZoom()
    // const index = tmsArr.findIndex(l=>l.min<=zoom && l.max>zoom)
    // 条件保持“左闭右开”
    const index = tmsArr.findIndex(l => zoom >= l.min && zoom < l.max);
    console.log('zoom', zoom);
    console.log('index', index);
    console.log('currentIndex', currentIndex);
    //如果index=-1说明在tms数组里面没有找到匹配的layer
    //如果currentIndex === index说明当前的索引和之前匹配的一样 没有变化 不需要改变
    if (index === -1 || index === currentIndex) return
    //先加载新的layer再移除之前的layer
    //首先保存之前的source和layer

    addLayer(tmsArr[index].sourceId, tmsArr[index].tmsSource, tmsArr[index].tmsLayerName)

    if (map.getLayer(tmsArr[currentIndex].tmsLayerName)) map.removeLayer(tmsArr[currentIndex].tmsLayerName)
    if (map.getSource(tmsArr[currentIndex].sourceId)) map.removeSource(tmsArr[currentIndex].sourceId)

    currentIndex = index
  }
  //这样有一个函数名去卸载 因为每次debounce(回调函数,)都会返回一个新的函数
  const debounceChangeLayer = debounce(changeLayer, 50)

  // 不能用生命周期管理事件，因为map是异步初始化的
  /* 根本原因是：你的 map 是异步初始化的，你在 onMapReady 回调里调用了 useStationLayer → 里面又调用了 useLayerByZoom → 里面直接调用了 onMounted / onUnmounted。
问题在于 生命周期钩子只能在组件 setup 执行期间调用，而不是在任意函数里（例如异步回调里）调用，所以 Vue 提示 “no active component instance”。 */
  //挂载时监听zoom缩放级别
  /* onMounted(() => {
    map.on('zoom', debounceChangeLayer)
  })
  //卸载时解绑zoom监听防止内存泄漏
  onUnmounted(() => {
    map.off('zoom', debounceChangeLayer)
  }) */

  return {
    bindZoom: () => {
      map.on('zoomend', debounceChangeLayer)
    },
    unbindZoom: () => {
      map.off('zoomend', debounceChangeLayer)
    }
  }
}