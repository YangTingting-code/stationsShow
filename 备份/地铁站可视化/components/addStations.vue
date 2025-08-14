<template></template>

<script setup lang="js">
  const vectorLayerUrl ="http://localhost:5173/geoserver/gwc/service/wmts?"+
"REQUEST=GetTile&SERVICE=WMTS&VERSION=1.0.0&LAYER=ytt:stations_us"+
"&STYLE=&TILEMATRIX=EPSG:900913:{z}&TILEMATRIXSET=EPSG:900913&"+
"FORMAT=application/vnd.mapbox-vector-tile&TILECOL={x}&TILEROW={y}";
/* <ResourceURL format="application/vnd.mapbox-vector-tile" resourceType="tile" template="http://localhost:8080/geoserver/gwc/service/wmts/rest/ytt:stations_us/{style}/{TileMatrixSet}/{TileMatrix}/{TileRow}/{TileCol}?format=application/vnd.mapbox-vector-tile"/> */
  
</script>

<style></style>