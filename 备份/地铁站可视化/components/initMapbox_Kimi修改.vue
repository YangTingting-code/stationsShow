<template>
  <h1>我是mapbox地图组件</h1>
  <div class="wrapper">
    <div id="map"></div>
  </div>
</template>

<script lang="ts" setup name='initMapbox'>
import { onMounted, type PropType, onUnmounted, ref } from 'vue'
import 'mapbox-gl/dist/mapbox-gl.css'
import mapboxgl from 'mapbox-gl'
import axios from 'axios'

const { center, zoom } = defineProps({
  center: {
    type: Array as unknown as PropType<[number, number]>,
    required: true
  },
  zoom: {
    type: Number,
    required: true
  }
})

let map: mapboxgl.Map
const hoveredPointId = ref<number | null>(null)

onMounted(async () => {
  mapboxgl.accessToken = 'pk.eyJ1IjoiaDEzdDd0eHoiLCJhIjoiY201dDNwN2ZoMHVoODJqb3RybXNndzMzcCJ9.fC69bV3KK7rSuAJ4RKeSSQ'
  
  map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/streets-v12',
    center: center,
    zoom: zoom,
  })

  let stations
  try {
    interface Feature {
      id?: number;
      properties: {
        lines: string[];
        title: string;
        address: string;
        url: string;
      };
    }
    
    const response = await axios({ url: '/data/stations.geojson' })
    stations = response.data
    
    // 确保每个要素都有唯一的数字ID
    stations.features.forEach((feature: Feature, index: number) => {
      feature.id = index
    })
    
  } catch (err) {
    console.error('加载站点数据失败:', err)
    return
  }

  // 使用 load 事件代替 style.load
  map.on('load', () => {
    // 添加数据源
    map.addSource('my-data', {
      type: 'geojson',
      data: stations
    })
    
    // 添加图层（包含过渡配置）
    map.addLayer({
      id: 'my-data',
      type: 'circle',
      source: 'my-data',
      paint: {
        'circle-radius': [
          'case',
          ['boolean', ['feature-state', 'hover'], false],
          12, // hover时半径
          8  // 默认半径
        ],
        'circle-color': [
          'match',
          ['at', 0, ['get', 'lines']],
          'Green', '#00A651',
          'Orange', '#F58220',
          'Silver', '#C0C0C0',
          'Blue', '#0072CE',
          'Yellow', '#FFD100',
          'Red', '#E4002B',
          '#999' // 默认色
        ],
        'circle-blur': [
          'case',
          ['boolean', ['feature-state', 'hover'], false],
          0.6, // hover时模糊
          0.0  // 默认无模糊
        ],
        'circle-opacity': 0.9,
        // 关键修复：添加 delay 参数
        'circle-blur-transition': { duration: 500, delay: 0 },
        'circle-radius-transition': { duration: 500, delay: 0 }
      },
      
    })

    // 鼠标交互事件 - 修复1：使用正确的事件名
    map.on('mouseenter', 'my-data', (e) => {
      if (!e.features || e.features.length === 0) return
      map.getCanvas().style.cursor = 'pointer'
      const feature = e.features[0]
      
      // 清除之前悬停的状态
      if (hoveredPointId.value !== null) {
        map.setFeatureState(
          { source: 'my-data', id: hoveredPointId.value },
          { hover: false }
        )
      }
      
      // 设置新悬停状态
      if (feature.id !== undefined) {
        hoveredPointId.value = feature.id as number
        map.setFeatureState(
          { source: 'my-data', id: hoveredPointId.value },
          { hover: true }
        )
      }
    })

    map.on('mouseleave', 'my-data', () => {
      map.getCanvas().style.cursor = ''
      
      if (hoveredPointId.value !== null) {
        map.setFeatureState(
          { source: 'my-data', id: hoveredPointId.value },
          { hover: false }
        )
        hoveredPointId.value = null
      }
    })

    // 点击弹出信息
    let currentPopup : mapboxgl.Popup | null = null
    map.on('click', 'my-data', (e) => {
      if (!e.features || e.features.length === 0) return
      //清除已有的popup
      if(currentPopup){
        currentPopup.remove()
        currentPopup = null
      }
      const feature = e.features[0]
      const properties = feature.properties
      
      const title = properties.title ? `<strong>Title:</strong> ${properties.title}` : ''
      const address = properties.address ? `<strong>Address:</strong> ${properties.address}` : ''
      const url = properties.url ? `<a href="${properties.url}" target="_blank">${properties.url}</a>` : ''
      
      currentPopup = new mapboxgl.Popup({ className: 'my-popup', closeOnClick: false })
        .setLngLat(e.lngLat)
        // .filter(Boolean) 会过滤掉 null、undefined、空字符串等假值，避免显示空行。
        .setHTML([title, address, url].filter(Boolean).join('<br>'))
        .addTo(map)
    })
  }) 
})

onUnmounted(() => {
  if (map) map.remove()
})
</script>

<style>
.wrapper {
  width: 1200px;
  margin: 0 auto;
}
#map {
  width: 100%;
  height: 80vh;
}

/* 自定义 Popup 样式 */
.my-popup .mapboxgl-popup-content {
  font-size: 14px;
  line-height: 1.4;
  white-space: normal;
  word-break: break-word;
  max-width: 250px;
  padding: 10px;
}

.my-popup .mapboxgl-popup-close-button {
  font-size: 16px;
  color: blue;
}

.my-popup {
  border-radius: 8px;
}
</style>