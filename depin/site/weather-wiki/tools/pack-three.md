# three.js 묶는 법

`src/arcade/three/three.js` 는 three 0.188.0 에서 게임이 쓰는 것만 골라 한 파일로 묶은 것. 바깥 주소에서 받지 않으려고 저장소에 둔다. 허락 글은 같은 폴더의 LICENSE.txt (MIT).

```
npm i three@0.188.0 esbuild
npx esbuild entry.js --bundle --format=esm --minify --outfile=three.js
```

묶은 뒤 첫 줄에 이름 · 판 · 허락 글 한 줄을 다시 붙인다. 새로 쓸 것이 있으면 아래 `entry.js` 에 더한다.

```js
export {WebGLRenderer,Scene,PerspectiveCamera,Group,Mesh,InstancedMesh,Points,BufferGeometry,BufferAttribute,PlaneGeometry,SphereGeometry,CylinderGeometry,IcosahedronGeometry,CircleGeometry,TorusGeometry,MeshBasicMaterial,MeshStandardMaterial,MeshPhysicalMaterial,MeshLambertMaterial,InstancedBufferGeometry,InstancedBufferAttribute,ShadowMaterial,ShaderMaterial,PointsMaterial,DirectionalLight,PointLight,HemisphereLight,AmbientLight,Texture,TextureLoader,CanvasTexture,DataTexture,PMREMGenerator,Color,Fog,Vector2,Vector3,Vector4,Quaternion,Matrix4,Euler,Raycaster,MathUtils,SRGBColorSpace,NoColorSpace,LinearSRGBColorSpace,AgXToneMapping,NeutralToneMapping,NoToneMapping,PCFSoftShadowMap,PCFShadowMap,VSMShadowMap,EquirectangularReflectionMapping,RepeatWrapping,ClampToEdgeWrapping,DoubleSide,BackSide,FrontSide,AdditiveBlending,NormalBlending,LinearFilter,LinearMipmapLinearFilter,RedFormat,RGBAFormat,UnsignedByteType,DynamicDrawUsage,CatmullRomCurve3,TubeGeometry,LatheGeometry,BoxGeometry,ConeGeometry,Float32BufferAttribute,LineSegments,LineBasicMaterial,FramebufferTexture,OrthographicCamera,RingGeometry,CapsuleGeometry,SpotLight,Shape,ExtrudeGeometry,MeshPhongMaterial,WebGLRenderTarget,HalfFloatType} from 'three';
export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
```
