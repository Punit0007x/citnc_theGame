#include "CITNCGameMode.h"
#include "CITNCCharacter.h"
#include "CITNCCampusStructures.h"
#include "EngineUtils.h"

ACITNCGameMode::ACITNCGameMode()
{
    DefaultPawnClass = ACITNCCharacter::StaticClass();
}

void ACITNCGameMode::BeginPlay()
{
    Super::BeginPlay();

    // Auto-spawn the default CITNC campus layout if no spawner is placed in the level yet
    bool bHasSpawner = false;
    for (TActorIterator<ACITNCCampusSpawner> It(GetWorld()); It; ++It)
    {
        bHasSpawner = true;
        break;
    }
    if (!bHasSpawner)
    {
        GetWorld()->SpawnActor<ACITNCCampusSpawner>(ACITNCCampusSpawner::StaticClass(), FVector::ZeroVector, FRotator::ZeroRotator);
    }
}
