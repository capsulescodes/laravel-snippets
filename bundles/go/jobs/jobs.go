package jobs

import "app/store"

var All = []any{
	ProcessPodcast{},
	OptimizePodcast{},
	ReleasePodcast{},
	TranscribePodcast{},
	PodcastFailed{},
	FlushPodcastCache{},
	SendReleaseNotification{},
	ReleaseFinished{},
	NotifyHosts{},
	UpdatePodcastFeed{},
	NotifySubscriber{},
	ShipOrder{},
	RecordShipment{},
	UpdateInventory{},
	ImportCsv{},
	ImportFinished{},
	SplitImport{},
	SendWeeklyDigest{},
	SendDigest{},
	store.FulfillOrder{},
}
