import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '@fontsource/lexend/600.css';
import '@fontsource/lexend/700.css';
import '@fontsource/lexend/800.css';
import '@fontsource/lexend/900.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import {Video, totalFrames} from './Video.jsx';

const demo = {tema: 'flat', formato: '16:9', escenas: [{tipo: 'titulo', texto: '¿Y si...?', dur: 3}]};

const Root = () => (
  <Composition
    id="YSI"
    component={({sb}) => <Video sb={sb} />}
    fps={30}
    width={1920}
    height={1080}
    durationInFrames={90}
    defaultProps={{sb: demo}}
    calculateMetadata={({props}) => {
      const v = props.sb.formato === '9:16';
      return {durationInFrames: totalFrames(props.sb), width: v ? 1080 : 1920, height: v ? 1920 : 1080};
    }}
  />
);

registerRoot(Root);
