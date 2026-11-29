import { Mesh, MeshPhysicalMaterial, type Object3D } from 'three'
import { factory, finishes, paints, useConfiguration } from './configuration'

// Only the seven primary paint panels use this material in the local GLB.
export function bindBodyPaint(model: Object3D, invalidate: () => void) {
  const panels: Mesh[] = []
  model.traverse(node => {
    if (node instanceof Mesh && node.name.startsWith('Body') &&
        node.material instanceof MeshPhysicalMaterial && node.material.name === 'Paint 1 Carmine') panels.push(node)
  })
  const original = panels[0]?.material
  if (!(original instanceof MeshPhysicalMaterial) || panels.some(panel => panel.material !== original)) {
    throw new Error('Primary body paint unavailable')
  }
  const custom = original.clone()
  const apply = () => {
    const { paint, finish } = useConfiguration.getState()
    const stock = paint === factory.paint && finish === factory.finish
    if (paint === factory.paint) custom.color.copy(original.color)
    else custom.color.set(paints[paint].swatch)
    custom.roughness = finishes[finish].roughness
    custom.clearcoatRoughness = finishes[finish].coatRoughness
    for (const panel of panels) panel.material = stock ? original : custom
    invalidate()
  }
  apply()
  const unsubscribe = useConfiguration.subscribe(apply)
  return () => {
    unsubscribe()
    for (const panel of panels) panel.material = original
    custom.dispose()
  }
}
