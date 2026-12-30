import type { Scene } from '../../types/trace';
import { ContainerView } from './ContainerView';
import { HistogramView } from './HistogramView';
import { RainView } from './RainView';

/** Names for the view tabs in the animation window's header. */
export const SCENE_NAMES: Record<Scene['kind'], string> = {
  rain: 'Rain',
  container: 'Container',
  histogram: 'Histogram',
};

/** Draws a step's extra animation. Add a case here for each new Scene kind. */
export function SceneView({ scene }: { scene: Scene }) {
  switch (scene.kind) {
    case 'rain':
      return <RainView scene={scene} />;
    case 'container':
      return <ContainerView scene={scene} />;
    case 'histogram':
      return <HistogramView scene={scene} />;
  }
}
