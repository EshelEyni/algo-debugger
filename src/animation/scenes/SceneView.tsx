import type { Scene } from '../../types/trace';
import { RainView } from './RainView';

/** Names for the view tabs in the animation window's header. */
export const SCENE_NAMES: Record<Scene['kind'], string> = {
  rain: 'Rain',
};

/** Draws a step's extra animation. Add a case here for each new Scene kind. */
export function SceneView({ scene }: { scene: Scene }) {
  switch (scene.kind) {
    case 'rain':
      return <RainView scene={scene} />;
  }
}
