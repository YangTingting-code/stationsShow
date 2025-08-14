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
import {debounce} from 'lodash'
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
    style: 'mapbox://styles/mapbox/dark-v11',
    center: center,
    zoom: zoom,
  })
  //数据处理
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

  //数据处理
    try{
      interface Feature {
        properties: {
          lines: string[];  // 这里假设 lines 是字符串数组
          // 其他属性
        };
        // 其他字段
      }
     stations =await axios({url:'/data/stations.geojson'})
      /* const arrLines = stations.data.features.map((feature:Feature) => {
        return feature.properties.lines
      })
      console.log(arrLines);
      const tmp =  uniqueArrayOfArrays(arrLines,false)
      console.log('string',JSON.stringify(tmp)) */
      stations.data.features.map((feature:Feature,index:number)=>{
        feature.id = index
      })
      
    }catch(err){
      console.dir(err);
    }

  // 使用 load 事件代替 style.load
  map.on('load', () => {
    const tmsStationsView = 'http://localhost:5173/geoserver/gwc/service/tms/1.0.0/ytt%3Astations_View@EPSG%3A900913@pbf/{z}/{x}/{y}.pbf'
    const tmsStationsView_10 = 'http://localhost:5173/geoserver/gwc/service/tms/1.0.0/ytt%3Astations_View_10@EPSG%3A900913@pbf/{z}/{x}/{y}.pbf'
    const tmsStationsView_12 = 'http://localhost:5173/geoserver/gwc/service/tms/1.0.0/ytt%3Astations_View_12@EPSG%3A900913@pbf/{z}/{x}/{y}.pbf'
    const tmsArr = [
      {min:0,max:10,tmsSource:tmsStationsView,sourceId:'tmsStationsView',tmsLayerName:'stations_View'},
      {min:10,max:12,tmsSource:tmsStationsView_10,sourceId:'tmsStationsView_10',tmsLayerName:'stations_View_10'},
      {min:12,max:17,tmsSource:tmsStationsView_12,sourceId:'tmsStationsView_12',tmsLayerName:'stations_View_12'},
    ]
    const pointLayerStyle = {
          'circle-radius': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            30, // hover时半径
            // 8  // 默认半径
            ['interpolate',
              ['linear'],
              ['get', 'points_in_cluster'], // 取属性point_count
              1,10,
              20,40,
              50,70
              // 1, 8,      // 点数为1时半径10
              // 4, 16,     // 点数为10时半径20
              // 10, 25      // 点数为50时半径30
            ],
        ],
          'circle-color': [
             'match',
              ['get', 'first_line'],
              'Green',   ['interpolate', ['linear'], ['get', 'points_in_cluster'],
                1, 'rgba(0, 150, 100, 0.85)',   // 亮绿
                50, 'rgba(0, 90, 60, 0.7)'     // 深绿
              ],
              'Orange',  ['interpolate', ['linear'], ['get', 'points_in_cluster'],
                1, 'rgba(255, 140, 60, 0.85)',  // 亮橙
                50, 'rgba(200, 100, 40, 0.7)'  // 深橙
              ],
              'Silver',  ['interpolate', ['linear'], ['get', 'points_in_cluster'],
                1, 'rgba(200, 200, 200, 0.85)', // 亮银
                50, 'rgba(150, 150, 150, 0.7)' // 深银
              ],
              'Blue',    ['interpolate', ['linear'], ['get', 'points_in_cluster'],
                1, 'rgba(100, 180, 255, 0.85)', // 亮蓝
                50, 'rgba(0, 80, 150, 0.7)'    // 深蓝
              ],
              'Yellow',  ['interpolate', ['linear'], ['get', 'points_in_cluster'],
                1, 'rgba(255, 210, 80, 0.85)',  // 亮黄
                50, 'rgba(180, 150, 0, 0.7)'   // 暗黄
              ],
              'Red',     ['interpolate', ['linear'], ['get', 'points_in_cluster'],
                1, 'rgba(255, 80, 100, 0.85)',  // 亮红
                50, 'rgba(150, 0, 30, 0.7)'    // 深红
              ],
                        ['interpolate', ['linear'], ['get', 'points_in_cluster'],
                1, 'rgba(160, 160, 160, 0.85)',           // 默认亮灰
                50, 'rgba(100, 100, 100, 0.7)'           // 默认深灰
              ]
          ],
          'circle-stroke-color': 'rgba(255, 255, 255, 0.2)',
          'circle-stroke-width': 1,
          'circle-blur': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            0.6, // hover时模糊
            0.0  // 默认无模糊
          ],
          'circle-opacity': 1,
          
        }
    const point_labels_layout = {
          'text-field': ['get', 'points_in_cluster'], // 直接显示 name 字段
          'text-size': 16,
          'text-anchor': 'center',       // 文字在圆圈中心
          'text-offset': [0, 0],         // 文字偏移
          'text-allow-overlap': true,     // 允许重叠（避免被隐藏）
          "text-font": ["literal", ["Times New Roman", "Arial Unicode MS Regular"]]
        }
    const point_labels_paint = {
          'text-color': '#fff',
          'text-halo-color': 'black',     // 白色描边增强可读性
          'text-halo-width': 0.6,
          // "text-emissive-strength":1 //文字会像“自带光源”一样，不受环境光照影响，看起来更亮。
        }
    //渲染数据
    function addCluster(sourceId,tmsSource,tmsLayerName){
      map.addSource(`${sourceId}`,{
        'scheme':'tms',
        'type':'vector',
        'tiles':[`${tmsSource}`],
      })
      //点圆圈图层
       map.addLayer({
        "id":`${tmsLayerName}`,
        'type':'circle',
        'source':`${sourceId}`,
        "source-layer":`${tmsLayerName}`,
        "layout":{},
        'paint': pointLayerStyle,
      })
      //移除原本存在的点文字图层
      if(map.getLayer('point-labels')) map.removeLayer('point-labels')
      map.addLayer({
        id: 'point-labels',
        type: 'symbol',
        'source':`${sourceId}`, // 你的数据源 id
        "source-layer":`${tmsLayerName}`, // 瓦片中的图层名
        layout: point_labels_layout,
        paint: point_labels_paint,
        filter:['!=',['get','points_in_cluster'],1]//过滤属性值是1的
      });

    }
    addCluster(tmsArr[1].sourceId,tmsArr[1].tmsSource,tmsArr[1].tmsLayerName)
    
    //监听zoom缩放级别
    map.on('zoom',debounce(changeLayer,50))
    //标记当前的索引号 如果第一次进changeLayer函数索引号是1 因为默认先加载的是tms[1]的 不要误移除了
    let currentIndex = 1
    //zoom变化逻辑
    function changeLayer(){
      const zoom = map.getZoom()
      // const index = tmsArr.findIndex(l=>l.min<=zoom && l.max>zoom)
      // 条件保持“左闭右开”
      const index = tmsArr.findIndex(l => zoom >= l.min && zoom < l.max);
      console.log('zoom',zoom);
      console.log('index',index);
      console.log('currentIndex',currentIndex);
      //如果index=-1说明在tms数组里面没有找到匹配的layer
      //如果currentIndex === index说明当前的索引和之前匹配的一样 没有变化 不需要改变
      if(index===-1 || index === currentIndex) return
      //先加载新的layer再移除之前的layer
      //首先保存之前的source和layer
      addCluster(tmsArr[index].sourceId,tmsArr[index].tmsSource,tmsArr[index].tmsLayerName)
      
      if(map.getLayer(tmsArr[currentIndex].tmsLayerName) ) map.removeLayer(tmsArr[currentIndex].tmsLayerName)
      if(map.getSource(tmsArr[currentIndex].sourceId)) map.removeSource(tmsArr[currentIndex].sourceId)
      
    
      currentIndex = index
    }
    // 鼠标交互事件 - 修复1：使用正确的事件名
    map.on('mouseenter', 'stations_View_12', (e) => {
      if (!e.features || e.features.length === 0) return
      map.getCanvas().style.cursor = 'pointer'
      const feature = e.features[0]
      console.log('!e',e.features[0]);
      
      // console.log('feature',feature);
      // 清除之前悬停的状态
      if (hoveredPointId.value !== null) {
        map.setFeatureState(
          { source: 'tmsStationsView_12', id: hoveredPointId.value,sourceLayer: 'stations_View_12'},
          { hover: false }
        )
      }
      // 设置新悬停状态
      if (feature.id !== undefined) {
        hoveredPointId.value = feature.id as number
        map.setFeatureState(
          { source: 'tmsStationsView_12', id: hoveredPointId.value, sourceLayer: 'stations_View_12'},
          { hover: true }
        )
      }
      const state = map.getFeatureState(
        { source: 'tmsStationsView_12', id: hoveredPointId.value,sourceLayer: 'stations_View_12'})
      console.log('state!!',state);
      
    })

    map.on('mouseleave', 'stations_View_12', () => {
      map.getCanvas().style.cursor = ''
      
      if (hoveredPointId.value !== null) {
        map.setFeatureState(
          { source: 'tmsStationsView_12', id: hoveredPointId.value,sourceLayer: 'stations_View_12' },
          { hover: false }
        )
        hoveredPointId.value = null
      }
    })

    // 点击弹出信息
    // let currentPopup : mapboxgl.Popup | null = null
    let currentPopup = new mapboxgl.Popup({ className: 'my-popup', closeOnClick: false })
    map.on('click', 'stations_View_12', (e) => {
      if (!e.features || e.features.length === 0) return
      console.log('e!!!',e.features[0].id)
      //清除已有的popup
      currentPopup.remove()
  
      const feature = e.features[0]
      const properties = feature.properties
      console.log('e!!!',e.features[0])
      const title = properties.title ? `<strong>Title:</strong> ${properties.title}` : ''
      const address = properties.address ? `<strong>Address:</strong> ${properties.address}` : ''
      const url = properties.url ? `<a href="${properties.url}" target="_blank">${properties.url}</a>` : ''
      
      currentPopup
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