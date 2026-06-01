/*
Este archivo tiene la configuración de los markadores y el modelo 3D
*/

// js/neuron-config.js
import * as THREE from 'three';

export const NEURON_CONFIG = {
    modelPath: '/neurona/neurona_moderna.glb',
    cameraInitPos: new THREE.Vector3(0, 2, 5),
    ambientLightIntensity: 0.6,
    dirLightIntensity: 1,
    markers: [
        {
            id: 'nucleo',
            num:1,
            position: new THREE.Vector3(-1.07, 0.04, 0.62),
            title: 'Nucleo',
            body: 'El elemento principal y más importante del soma es el núcleo, en el que se hayan las instrucciones genéticas que rigen la formación, crecimiento, funcionamiento y muerte de la neurona, es decir el ADN.',
            color: '#944712'
        },
        {
            id: 'axon',
            num:2,
            position: new THREE.Vector3(-0.80, -0.17, 0.18),
            title: 'Axón',
            body: 'Prolongación larga que conduce impulsos eléctricos desde el soma hacia otras neuronas o músculos. Puede medir hasta 1 metro en humanos.',
            color: '#7a6b85',
        },
        {
            id: 'dendrite',
            num:3,
            position: new THREE.Vector3(-0.83, 0.40, -0.20),
            title: 'Dendritas',
            body: 'Extensiones cortas y ramificadas que reciben señales de otras neuronas y las transmiten al cuerpo celular (soma).',
            color: '#7a6b85',
        },
        {
            id: 'cellSwa',
            num:4,
            position: new THREE.Vector3(-0.50, -0.31, 0.20),
            title: 'Célula de Schwann',
            body: 'Las células de Schwann, también llamadas neurolemocitos, constituyen un tipo específico de células gliales situadas en el sistema nervioso periférico. Las células gliales son células del tejido nervioso encargadas de realizar funciones auxiliares y de soporte de las neuronas (sostén, nutrición o guía y control de las migraciones neuronales en las primeras fases del desarrollo, entre otras).',
            color: '#ff6b9d',
        },
        {
            id: 'soma',
            num:5,
            position: new THREE.Vector3(-1.12, 0.22, 0.40),
            title: 'Soma (Cuerpo Celular)',
            body: 'Núcleo de la neurona. Contiene el núcleo celular y la maquinaria metabólica que mantiene viva a la célula.',
            color: '#7a6b85',
        },
        {
            id: 'myelin',
            num:6,
            position: new THREE.Vector3(-0.12, -0.27, 0.02),
            title: 'Vaina de Mielina',
            body: 'Capa aislante de lípidos producida por células de Schwann. Acelera la conducción del impulso nervioso hasta 100 m/s.',
            color: '#ffd166',
        },
        {
            id: 'Terminal Axón',
            num:7,
            position: new THREE.Vector3(1.61, -0.53, -0.66),
            title: 'Nodo de Ranvier',
            body: 'Los nódulos de Ranvier, o nodos de Ranvier, son unas pequeñas aperturas que se encuentran de manera intercalada entre las vainas de mielina que cubren los axones neuronales. Permiten el contacto entre el axón con el espacio extracelular, y con esto, hacen posible la entrada de electrolitos de sodio, de potasio, y otros elementos químicos.',
            color: '#7a6b85',
        }
    ]
};