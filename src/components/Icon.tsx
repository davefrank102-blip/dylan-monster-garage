const D = {
  sound: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z', mute: 'M3 9v6h4l5 5V4L7 9H3zm18 .4L19.6 8 17 10.6 14.4 8 13 9.4l2.6 2.6L13 14.6l1.4 1.4 2.6-2.6 2.6 2.6 1.4-1.4-2.6-2.6L21 9.4z',
  home: 'M12 3 2 12h3v8h5v-6h4v6h5v-8h3L12 3z', plus: 'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6V4z', trash: 'M6 7h12l-1 14H7L6 7zm3-3h6l1 2h4v2H4V6h4l1-2z', left: 'M16 4 5 12l11 8V4z', right: 'M8 4l11 8L8 20V4z', check: 'M9 16.2 4.8 12l-2.3 2.3L9 20.8 21.5 8.3 19.2 6 9 16.2z', again: 'M12 5V1L6 6l6 5V7.5a5 5 0 1 1-5 5H4a8 8 0 1 0 8-7.5z', star: 'M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7L12 17.6 5.6 21.2l1.6-7L1.800 9.400l7.200-.8L12 2z', pause: 'M6 4h4v16H6V4zm8 0h4v16h-4V4z', tough: 'M13 2 4 14h6l-1 8 9-12h-6l1-8z',
}
export type IconName = keyof typeof D
export const Icon = ({ n }: { n: IconName }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={D[n]} fill="currentColor" /></svg>
