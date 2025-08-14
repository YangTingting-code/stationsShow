<!-- 展示Mapbox地图的容器，地图初始化、销毁的生命周期
props接收地图初始配置（中心点、缩放级别、样式url）
它会在地图准备好后，通过事件告诉父组件“我准备好了”，并把地图实例传出去 -->
<template>
  <div class="map-container" ref="mapContainer"></div>
</template>

<script lang="ts" setup name='MapboxMap'>
  import mapboxgl from 'mapbox-gl'
  import { onMounted,ref,onUnmounted } from 'vue'
  const props = defineProps<{center:[number,number],zoom:number,styleUrl?:string}>()
  let map: mapboxgl.Map | null = null
  const mapContainer = ref<HTMLDivElement|null>(null)
  //先声明 ,告诉 Vue “我可能会发哪些事件”
  const emits = defineEmits<{mapReady:[map:mapboxgl.Map]}>() // 具名元组语法：事件名 + 参数类型
  onMounted(()=>{
    mapboxgl.accessToken = 'pk.eyJ1IjoiaDEzdDd0eHoiLCJhIjoiY201dDNwN2ZoMHVoODJqb3RybXNndzMzcCJ9.fC69bV3KK7rSuAJ4RKeSSQ'
    map = new mapboxgl.Map({
      container:mapContainer.value!,
      center:props.center,
      zoom:props.zoom,
      style:props.styleUrl ?? 'mapbox://styles/mapbox/dark-v11'
    })
    //再使用（真正发出事件）
    map.on('style.load',()=>{
      emits('mapReady',map!)
    })
  })
 
  onUnmounted(()=>{
    //mapbox API 的方法 可以remove移除地图实例
    if(map) map.remove()
  })
  

</script>

<style>
  
</style>