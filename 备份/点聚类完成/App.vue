<template>
  <div>我是app组件</div>
  <initMapbox :center="center" :zoom='zoom'/>
</template>

<script setup lang="ts">
  import initMapbox from './components/initMapbox.vue'
  
  const center = [-77.0323, 38.9131]
  const zoom = 10
</script>

<style>
  *{
    margin: 0;
    border: 0;
    box-sizing: border-box;
  }
</style>
