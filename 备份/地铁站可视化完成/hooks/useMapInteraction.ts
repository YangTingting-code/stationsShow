import { ref } from "vue"
import mapboxgl from 'mapbox-gl'
export function useMapInteraction(map: mapboxgl.Map) {
  let currentPopup = new mapboxgl.Popup({ className: 'my-popup', closeOnClick: false })
  const hoveredPointId = ref<number | null>(null)
  //单独声明sourceId/layerName作为全局变量，为了能在其他函数中使用
  let sourceId: string
  let layerName: string
  /*  function popup(tmsLayerName: string) {
     // 点击弹出信息
     // let currentPopup : mapboxgl.Popup | null = null
     let currentPopup = new mapboxgl.Popup({ className: 'my-popup', closeOnClick: false })
     map.on('click', tmsLayerName, (e) => {
       if (!e.features || e.features.length === 0) return
       console.log('e!!!', e.features[0].id)
       //清除已有的popup
       currentPopup.remove()
       const feature = e.features[0]
       const properties = feature.properties
       console.log('e!!!', e.features[0])
       const title = properties!.title ? `<strong>Title:</strong> ${properties!.title}` : ''
       const address = properties!.address ? `<strong>Address:</strong> ${properties!.address}` : ''
       const url = properties!.url ? `<a href="${properties!.url}" target="_blank">${properties!.url}</a>` : ''
       currentPopup
         .setLngLat(e.lngLat)
         // .filter(Boolean) 会过滤掉 null、undefined、空字符串等假值，避免显示空行。
         .setHTML([title, address, url].filter(Boolean).join('<br>'))
         .addTo(map)
     })
   } */
  function bindIn(_sourceId: string, _layerName: string) {
    sourceId = _sourceId
    layerName = _layerName
    map.on('mouseenter', layerName, onEnter)
    map.on('mouseleave', layerName, onLeave)
    map.on('click', layerName, onClick)
  }
  function unbindIn(_sourceId: string, _layerName: string) {
    sourceId = _sourceId
    layerName = _layerName
    map.off('mouseenter', layerName, onEnter)
    map.off('mouseleave', layerName, onLeave)
    map.off('click', layerName, onClick)
  }
  function onEnter(e: any) {
    if (!e.features || e.features.length === 0) return
    map.getCanvas().style.cursor = 'pointer'
    const feature = e.features[0]
    // 清除之前悬停的状态
    if (hoveredPointId.value !== null) {
      map.setFeatureState(
        { source: sourceId, id: hoveredPointId!.value, sourceLayer: layerName },
        { hover: false }
      )
    }
    // 设置新悬停状态
    if (feature.id !== undefined) {
      hoveredPointId!.value = feature.id as number
      map.setFeatureState(
        { source: sourceId, id: hoveredPointId!.value, sourceLayer: layerName },
        { hover: true }
      )
    }
  }
  function onLeave() {
    map.getCanvas().style.cursor = ''
    if (hoveredPointId.value !== null) {
      map.setFeatureState(
        { source: sourceId, id: hoveredPointId!.value, sourceLayer: layerName },
        { hover: false }
      )
      hoveredPointId!.value = null
    }
  }
  function onClick(e: any) {
    if (!e.features || e.features.length === 0) return
    console.log('e!!!', e.features[0].id)
    //清除已有的popup
    currentPopup.remove()
    const feature = e.features[0]
    const properties = feature.properties
    console.log('e!!!', e.features[0])
    const title = properties!.title ? `<strong>Title:</strong> ${properties!.title}` : ''
    const address = properties!.address ? `<strong>Address:</strong> ${properties!.address}` : ''
    const url = properties!.url ? `<a href="${properties!.url}" target="_blank">${properties!.url}</a>` : ''
    currentPopup
      .setLngLat(e.lngLat)
      // .filter(Boolean) 会过滤掉 null、undefined、空字符串等假值，避免显示空行。
      .setHTML([title, address, url].filter(Boolean).join('<br>'))
      .addTo(map)
  }
  return { bindIn, unbindIn }
}