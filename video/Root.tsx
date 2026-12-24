import React from "react";
import { Composition } from "remotion";
import { Folge, type Aufgabe, type Zeiten } from "./band/Folge";

type Props = { z: Zeiten; aufgabe: Aufgabe };
/** z und aufgabe kommen als --props aus pipeline/folge.ts, die Länge aus dem Ton */
export const Root: React.FC = () => <Composition id="Folge" component={Folge} defaultProps={{} as Props} width={1080} height={1920} fps={30} durationInFrames={30} calculateMetadata={({ props }) => ({ durationInFrames: props.z ? Math.round(props.z.dauer * 30) : 30 })} />;
