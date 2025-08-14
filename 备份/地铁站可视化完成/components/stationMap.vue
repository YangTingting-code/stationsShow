<template>
  <MapboxMap :zoom=10 :center=[-77.0323,38.9131] @map-ready = 'onMapReady' />
</template>

<script setup lang="ts" name="stationMap">
 
  import MapboxMap from './MapboxMap.vue'
  import {useStationLayer} from '../hooks/useStationLayer.ts'
  import { onUnmounted} from 'vue'
  // 为什么不给父组件用挂载钩子
  /* 这里的回调会在 子组件挂载完成并且地图准备好之后才触发
无论父组件本身是否挂载，这个回调执行时，你就可以安全绑定图层和事件
所以 不需要给父组件额外加 onMounted */
let stationLayer: ReturnType<typeof useStationLayer> | null = null
function onMapReady(map:mapboxgl.Map){
  stationLayer = useStationLayer(map)
    stationLayer!.bind()
}

  onUnmounted(()=>{
    stationLayer!.unbind()
  })
</script>

<style>
.map-container{
    margin: 0 auto;
    width: 1200px;
    height: 80vh;
  }
.mapboxgl-popup-content{
  word-break: break-word;
}
</style>