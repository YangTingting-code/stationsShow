export interface layerConfig {
  min: number,
  max: number,
  tmsSource: string,
  sourceId: string,
  tmsLayerName: string
}

export function useStationData() {
  const tmsStationsView_9 = 'http://localhost:5173/geoserver/gwc/service/tms/1.0.0/ytt%3Astations_View@EPSG%3A900913@pbf/{z}/{x}/{y}.pbf'
  const tmsStationsView_10 = 'http://localhost:5173/geoserver/gwc/service/tms/1.0.0/ytt%3Astations_View_10@EPSG%3A900913@pbf/{z}/{x}/{y}.pbf'
  const tmsStationsView_12 = 'http://localhost:5173/geoserver/gwc/service/tms/1.0.0/ytt%3Astations_View_12@EPSG%3A900913@pbf/{z}/{x}/{y}.pbf'
  const layerConfig: layerConfig[] = [
    { min: 0, max: 10, tmsSource: tmsStationsView_9, sourceId: 'tmsStationsView_9', tmsLayerName: 'stations_View' },
    { min: 10, max: 12, tmsSource: tmsStationsView_10, sourceId: 'tmsStationsView_10', tmsLayerName: 'stations_View_10' },
    { min: 12, max: 17, tmsSource: tmsStationsView_12, sourceId: 'tmsStationsView_12', tmsLayerName: 'stations_View_12' },
  ]
  return layerConfig
} 