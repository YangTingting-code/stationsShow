<template>
  <h1>我是mapbox地图组件</h1>
  <div class="wrapper">
    <div id="map"></div>
    
  </div>
  
</template>

<script lang="ts" setup name ='initMapbox'>
  import {onMounted,type PropType,onUnmounted} from 'vue'
  import 'mapbox-gl/dist/mapbox-gl.css'
  import mapboxgl from 'mapbox-gl'
  
  import axios from 'axios'
  import {uniqueArrayOfArrays}  from '@/utils/arrayUtils'

  // import myData from ''  //传入经纬度zoom缩放级别
  const {center,zoom} = defineProps({
    center:{
      type:Array as unknown as PropType<[number,number]>,
      required:true
    },
    zoom:{
      type:Number,
      required:true
    }
  })
  //map变量作用域 组件级别变量
  let map:mapboxgl.Map
  onMounted(async ()=>{
  mapboxgl.accessToken = 'pk.eyJ1IjoiaDEzdDd0eHoiLCJhIjoiY201dDNwN2ZoMHVoODJqb3RybXNndzMzcCJ9.fC69bV3KK7rSuAJ4RKeSSQ'
    map = new mapboxgl.Map({
      container:'map',//容器id
      style:'mapbox://styles/mapbox/streets-v12',//风格url
      center:center,//[lng,lat]
      zoom:zoom,
    })
    let stations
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

    map.on('style.load',()=>{
      map.addSource('my-data', {
        "type": "geojson",
        "data": stations.data
      })
       map.addLayer({
        id: 'my-data',
        type: 'circle',
        source: 'my-data',
        
        paint: {
          'circle-radius': [
            'case',
            ['boolean',['feature-state','hover'],false],
            40,//hover时半径
            16//默认半径
          ],
          'circle-color': 
          [
            'match',
            ['at', 0, ['get', 'lines']],  // 取 lines 数组第一个元素
              'Green', '#00A651',
              'Orange', '#F58220',
              'Silver', '#C0C0C0',
              'Blue', '#0072CE',
              'Yellow', '#FFD100',
              'Red', '#E4002B',
              '#999'  // 默认色
          ],
          // 发光效果用 circle-blur 和 circle-opacity 配合实现
          'circle-blur':
          [
            'case',
            ['boolean',['feature-state','hover'],false],
            0.6,//模糊半径制造发光效果
            0.0
          ],
          'circle-opacity':0.9,
          'circle-blur-transition':{duration: 500, delay: 0 },
          'circle-radius-transition':{ duration: 500, delay: 0 }
          
        },
        
        
      })

      //业务一：点击弹出信息
      map.addInteraction('poi-click-interaction',{
        type:'click',
        target:{layerId:'my-data'},
        handler: (e) => {
          const lngLat = e.lngLat
          if(e.feature){
            const properties = e.feature.properties
            const [title,url,address] = Object.keys(properties)
              .filter(key=>['title','address','url'].includes(key))
              .map(key=>{
                switch (key){
                  case 'title':
                    return `<strong>Title:</strong>${properties[key]}`
                  case 'address':
                    return `<strong>Adress:</strong>${properties[key]}`
                  case 'url':
                    return`<a href="${properties[key]}" target="_blank">${properties[key]}</a>`
                  default:
                    return
                }
            })
            new mapboxgl.Popup({className:'my-popup',closeOnClick:false})
              .setLngLat(lngLat)
              .setHTML(title+'<br>'+address+'<br>'+url)
              .addTo(map)
          }
        }
      })
      //业务一优化：鼠标进入要素鼠标手会改变
      let hoveredPointId:number | null =null 
      map.on('mouseenter','my-data',(e)=>{
        if(!e.features || e.features.length === 0) return
        console.log('Mouse enter', e.features[0].id, e.features[0].state)
        map.getCanvas().style.cursor = 'pointer'
        //清除之前悬停的状态
        if(hoveredPointId!==null){
          map.setFeatureState(
            {source:'my-data',id:hoveredPointId},
            {hover:false}
          )
        }
        //设置新悬停状态
        hoveredPointId = e.features[0].id
        map.setFeatureState(
          {source:'my-data',id:hoveredPointId},
          {hover:true}
        )
      })

      map.on('mouseleave','my-data',()=>{
        map.getCanvas().style.cursor = ''
          if(hoveredPointId!==null){
            map.setFeatureState(
              {source:'my-data',id:hoveredPointId},
              {hover:false}
            )
            hoveredPointId = null
          }
      })
      //业务三：将地图置于单击的要素上
      //业务二：点聚合

    })

    
  })
  onUnmounted(()=>{
    if(map){
      map.remove()
    }
  })
  
</script>

<style>

  .wrapper{
    width: 1200px;
    margin: 0 auto;
  }
  #map{
    width: 100%;
    height: 80vh;
  }
  
  /* 自定义 Popup 样式 */
.my-popup .mapboxgl-popup-content {
  font-size: 14px ;
  line-height: 1.4 ;
  white-space: normal ;
  word-break: break-word ; /* 长单词或URL自动断行 */
  max-width: 250px; /* 控制最大宽度 */
  padding: 10px ;
}

.my-popup .mapboxgl-popup-close-button {
  font-size: 16px ;
  color: blue ; /* 关闭按钮颜色 */
}

/* 可选：修改 Popup 边框和阴影 */
.my-popup {
  border-radius: 8px ;
}
  
</style>